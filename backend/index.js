const express = require('express');
const cors = require('cors');
const { ConnectionError, ConnectionAcquireTimeoutError } = require('sequelize');
require('dotenv').config();

const sequelize = require('./config/db');
const productRoutes = require('./routes/product');
const userRoutes = require('./routes/user');

const app = express();
let ready = false;
let connecting = false;
let retryDelay = 1000;

async function connectDatabase() {
  if (connecting) return;
  connecting = true;
  ready = false;
  try {
    await sequelize.sync();
    ready = true;
    connecting = false;
    retryDelay = 1000;
    console.log('Database ready');
  } catch (error) {
    console.error('Database unavailable:', error.original?.code || error.name);
    setTimeout(() => {
      connecting = false;
      connectDatabase();
    }, retryDelay);
    retryDelay = Math.min(retryDelay * 2, 30000);
  }
}

function unavailable(res) {
  return res.set('Retry-After', '5').status(503).json({
    success: false, error: 'The store database is temporarily unavailable. Please try again shortly.'
  });
}

app.use(cors());
app.get('/', (req, res) => res.send('Express App is Running'));
app.get('/ready', (req, res) => ready ? res.json({ready: true}) : unavailable(res));
app.use((req, res, next) => ready ? next() : unavailable(res));
app.use(express.json());
app.use('/', productRoutes);
app.use('/', userRoutes);
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof ConnectionError || error instanceof ConnectionAcquireTimeoutError) {
    connectDatabase();
    return unavailable(res);
  }
  return next(error);
});

app.listen(process.env.PORT || 4000, () => {
  console.log('Store API listening');
  connectDatabase();
});
