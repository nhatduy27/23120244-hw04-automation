const { API_BASE_URL } = require('./constants');

let seq = 0;

function uniqueSuffix() {
  seq += 1;
  return `${Date.now()}_${process.pid}_${seq}_${Math.floor(Math.random() * 10000)}`;
}

async function registerUser(request, { name, email, password }) {
  const res = await request.post(`${API_BASE_URL}/api/register`, {
    data: { name, email, password },
  });
  return res;
}

async function loginUser(request, email, password) {
  const res = await request.post(`${API_BASE_URL}/api/login`, {
    data: { email, password },
  });
  const body = await res.json();
  return { status: res.status(), body };
}

async function createIsolatedUser(request, prefix = 'auto_user') {
  const tag = uniqueSuffix();
  const credentials = {
    name: `User ${tag}`,
    email: `${prefix}_${tag}@eshop.com`,
    password: 'Password123!',
  };
  const regRes = await registerUser(request, credentials);
  if (regRes.status() !== 200) {
    throw new Error(`Failed to register isolated user: ${regRes.status()} ${await regRes.text()}`);
  }
  const { status, body } = await loginUser(request, credentials.email, credentials.password);
  if (status !== 200 || !body.token) {
    throw new Error(`Failed to login isolated user: ${status}`);
  }
  return {
    ...credentials,
    id: body.user.id,
    role: body.user.role,
    token: body.token,
    user: body.user,
  };
}

async function getMyProfile(request, token) {
  const res = await request.get(`${API_BASE_URL}/api/users/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return { status: res.status(), body: await res.json() };
}

async function updateMyProfile(request, token, payload) {
  const res = await request.put(`${API_BASE_URL}/api/users/me`, {
    headers: { Authorization: `Bearer ${token}` },
    data: payload,
  });
  return { status: res.status(), body: await res.json() };
}

module.exports = {
  uniqueSuffix,
  registerUser,
  loginUser,
  createIsolatedUser,
  getMyProfile,
  updateMyProfile,
};
