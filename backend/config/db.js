const { Sequelize } = require('sequelize');
require('dotenv').config();

function connectPostgres(connectionString) {
  const url = new URL(connectionString);
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) {
    throw new Error('DATABASE_URL must be a PostgreSQL connection string.');
  }
  // Configure TLS on the driver so URL options cannot override certificate checks.
  url.searchParams.delete('sslmode');
  return new Sequelize(url.toString(), {
    dialect: 'postgres',
    dialectOptions: { ssl: { rejectUnauthorized: true } },
    logging: false
  });
}

const sequelize = process.env.DATABASE_URL ? connectPostgres(process.env.DATABASE_URL) : new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'mysql',
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    }
  }
);

module.exports = sequelize;
