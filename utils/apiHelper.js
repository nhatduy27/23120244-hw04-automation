const { API_BASE_URL, DEFAULT_ADMIN } = require('./constants');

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

async function loginAdmin(request) {
  const { status, body } = await loginUser(request, DEFAULT_ADMIN.email, DEFAULT_ADMIN.password);
  if (status !== 200 || !body.token) {
    throw new Error(`Failed to login default admin: ${status}`);
  }
  return { token: body.token, user: body.user };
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

async function createOrder(request, token, { total_amount, shipping_address }) {
  const res = await request.post(`${API_BASE_URL}/api/checkout`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { total_amount, shipping_address },
  });
  const body = await res.json();
  if (res.status() !== 200 || !body.orderId) {
    throw new Error(`Failed to create order: ${res.status()} ${JSON.stringify(body)}`);
  }
  return body.orderId;
}

async function getOrderById(request, orderId) {
  const res = await request.get(`${API_BASE_URL}/api/orders/${orderId}`);
  return { status: res.status(), body: await res.json() };
}

async function cancelOrderByUser(request, token, orderId) {
  const res = await request.put(`${API_BASE_URL}/api/orders/${orderId}/cancel`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return { status: res.status(), body: await res.json() };
}

async function updateOrderStatusByAdmin(request, adminToken, orderId, status) {
  const res = await request.put(`${API_BASE_URL}/api/admin/orders/${orderId}/status`, {
    headers: { Authorization: `Bearer ${adminToken}` },
    data: { status },
  });
  return { status: res.status(), body: await res.json() };
}

async function advanceOrderToState(request, adminToken, orderId, targetStatus) {
  const paths = {
    pending: [],
    confirmed: ['confirmed'],
    shipping: ['confirmed', 'shipping'],
    delivered: ['confirmed', 'shipping', 'delivered'],
    canceled: ['canceled'],
  };
  const steps = paths[targetStatus];
  if (!steps) {
    throw new Error(`Unsupported target order state: ${targetStatus}`);
  }
  for (const nextStatus of steps) {
    const res = await updateOrderStatusByAdmin(request, adminToken, orderId, nextStatus);
    if (res.status !== 200) {
      throw new Error(
        `Failed to advance order ${orderId} to ${nextStatus}: ${res.status} ${JSON.stringify(res.body)}`
      );
    }
  }
}

async function getCoupons(request, token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
  const res = await request.get(`${API_BASE_URL}/api/coupons`, { headers });
  return { status: res.status(), body: await res.json() };
}

async function createCoupon(request, token, payload) {
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
  const res = await request.post(`${API_BASE_URL}/api/admin/coupons`, {
    headers,
    data: payload,
  });
  return { status: res.status(), body: await res.json() };
}

async function deleteCoupon(request, token, couponId) {
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
  const res = await request.delete(`${API_BASE_URL}/api/admin/coupons/${couponId}`, {
    headers,
  });
  return { status: res.status(), body: await res.json() };
}

module.exports = {
  uniqueSuffix,
  registerUser,
  loginUser,
  loginAdmin,
  createIsolatedUser,
  getMyProfile,
  updateMyProfile,
  createOrder,
  getOrderById,
  cancelOrderByUser,
  updateOrderStatusByAdmin,
  advanceOrderToState,
  getCoupons,
  createCoupon,
  deleteCoupon,
};
