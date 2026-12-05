const configured = process.env.REACT_APP_API_URL;
export const api = (configured || (process.env.NODE_ENV === 'production'
  ? '/api'
  : 'https://ecommerce-website-cywu.onrender.com')).replace(/\/+$/, '');
