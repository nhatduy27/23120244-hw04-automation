const API_BASE_URL = process.env.API_BASE_URL || 'http://127.0.0.1:3000';
const WEB_BASE_URL = process.env.WEB_BASE_URL || 'http://127.0.0.1:5173';
const ADMIN_BASE_URL = process.env.ADMIN_BASE_URL || 'http://127.0.0.1:5174';

const DEFAULT_USER = {
  email: 'test@eshop.com',
  password: 'Test1234!',
  name: 'Test User',
  role: 'user',
};

const DEFAULT_ADMIN = {
  email: 'admin@eshop.com',
  password: 'Admin123!',
  name: 'Admin User',
  role: 'admin',
};

module.exports = {
  API_BASE_URL,
  WEB_BASE_URL,
  ADMIN_BASE_URL,
  DEFAULT_USER,
  DEFAULT_ADMIN,
};
