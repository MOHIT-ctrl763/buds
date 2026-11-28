const rawBase = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? '/api' : 'https://buds-backend.onrender.com/api')
).replace(/\/+$/, '');
const API_BASE = rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`;

async function request(path, options = {}) {
  const { headers: customHeaders, ...restOptions } = options;
  const res = await fetch(`${API_BASE}${path}`, {
    ...restOptions,
    headers: {
      'Content-Type': 'application/json',
      ...(customHeaders || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getProducts: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/products${query ? `?${query}` : ''}`);
  },
  getProductById: (id) => request(`/products/${id}`),
  validatePromo: (code, subtotal) =>
    request('/promos/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal }),
    }),
  createOrder: (payload) => {
    const token = localStorage.getItem('rocko_customer_token') || '';
    return request('/orders', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify(payload),
    });
  },
  trackOrder: (orderId) => request(`/orders/${encodeURIComponent(orderId)}`),
  submitContact: (payload) =>
    request('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  subscribeNewsletter: (email) =>
    request('/newsletter/subscribe', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  getVideos: () => request('/videos'),
  getCarousel: () => request('/carousel'),
  getSettings: () => request('/settings'),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: (token) =>
    request('/auth/me', { headers: { Authorization: `Bearer ${token}` } }),
  getMyOrders: (token) =>
    request('/orders/my', { headers: { Authorization: `Bearer ${token}` } }),
  cancelMyOrder: (orderId, reason) => {
    const token = localStorage.getItem('rocko_customer_token') || '';
    return request(`/orders/${encodeURIComponent(orderId)}/cancel`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify({ reason }),
    });
  },
  requestReturnOrder: (orderId, payload) => {
    const token = localStorage.getItem('rocko_customer_token') || '';
    return request(`/orders/${encodeURIComponent(orderId)}/return`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify(payload),
    });
  },
  sendOtp: async (email, purpose = '') => {
    if (import.meta.env.DEV) {
      return request('/otp/send', {
        method: 'POST',
        body: JSON.stringify({ email, purpose }),
      });
    }
    const res = await fetch('/api/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, purpose }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `Failed to send OTP (${res.status})`);
    }
    return data;
  },
  verifyOtp: (email, otp) =>
    request('/otp/verify', { method: 'POST', body: JSON.stringify({ email, otp }) }),
  getProductReviews: (productId) =>
    request(`/reviews/${encodeURIComponent(productId)}`),
  submitProductReview: (productId, payload) => {
    const token = localStorage.getItem('rocko_customer_token') || '';
    return request(`/reviews/${encodeURIComponent(productId)}`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify(payload),
    });
  },
};
