const rawBase = (
  import.meta.env.VITE_ADMIN_API_URL ||
  (import.meta.env.DEV ? '/api/admin' : 'https://buds-superadmin-backend.onrender.com/api/admin')
).replace(/\/+$/, '');
const API_BASE = rawBase.endsWith('/api/admin') ? rawBase : `${rawBase}/api/admin`;

function getToken() {
  return localStorage.getItem('rocko_superadmin_token') || '';
}

async function request(path, options = {}) {
  const { headers: customHeaders, ...restOptions } = options;
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...restOptions,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(customHeaders || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const adminApi = {
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  getMe: () => request('/auth/me'),
  getOverview: () => request('/overview'),

  // Products
  createProduct: (payload) =>
    request('/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id, updates) =>
    request(`/products/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),
  deleteProduct: (id) =>
    request(`/products/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Orders
  updateOrderStatus: (orderId, status) =>
    request(`/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  updateOrderShipping: (orderId, payload) =>
    request(`/orders/${encodeURIComponent(orderId)}/shipping`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  updatePaymentStatus: (orderId, paymentStatus) =>
    request(`/orders/${encodeURIComponent(orderId)}/payment`, {
      method: 'PATCH',
      body: JSON.stringify({ paymentStatus }),
    }),
  updateReturnStatus: (orderId, status, adminNote = '') =>
    request(`/orders/${encodeURIComponent(orderId)}/return`, {
      method: 'PATCH',
      body: JSON.stringify({ status, adminNote }),
    }),
  deleteOrder: (orderId) =>
    request(`/orders/${encodeURIComponent(orderId)}`, { method: 'DELETE' }),

  // Users
  createUser: (payload) =>
    request('/users', { method: 'POST', body: JSON.stringify(payload) }),
  updateUserRole: (id, role) =>
    request(`/users/${encodeURIComponent(id)}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),
  toggleUserStatus: (id) =>
    request(`/users/${encodeURIComponent(id)}/status`, { method: 'PATCH' }),
  deleteUser: (id) =>
    request(`/users/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Store Settings
  updateSettings: (payload) =>
    request('/settings', { method: 'PATCH', body: JSON.stringify(payload) }),

  // Hero Carousel CMS
  createCarouselSlide: (payload) =>
    request('/carousel', { method: 'POST', body: JSON.stringify(payload) }),
  updateCarouselSlide: (id, payload) =>
    request(`/carousel/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  toggleCarouselSlide: (id) =>
    request(`/carousel/${encodeURIComponent(id)}/toggle`, { method: 'PATCH' }),
  deleteCarouselSlide: (id) =>
    request(`/carousel/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Promos
  createPromo: (payload) =>
    request('/promos', { method: 'POST', body: JSON.stringify(payload) }),
  togglePromo: (code) =>
    request(`/promos/${encodeURIComponent(code)}/toggle`, { method: 'PATCH' }),
  deletePromo: (code) =>
    request(`/promos/${encodeURIComponent(code)}`, { method: 'DELETE' }),

  // Inquiries
  updateInquiryStatus: (id, status) =>
    request(`/inquiries/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Videos
  createVideo: (payload) =>
    request('/videos', { method: 'POST', body: JSON.stringify(payload) }),
  toggleVideo: (id) =>
    request(`/videos/${encodeURIComponent(id)}/toggle`, { method: 'PATCH' }),
  deleteVideo: (id) =>
    request(`/videos/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Newsletter
  deleteSubscriber: (email) =>
    request(`/subscribers/${encodeURIComponent(email)}`, { method: 'DELETE' }),

  // Reviews
  createReview: (payload) =>
    request('/reviews', { method: 'POST', body: JSON.stringify(payload) }),
  updateReviewStatus: (id, status) =>
    request(`/reviews/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteReview: (id) =>
    request(`/reviews/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // ImageKit Media Auth & Direct Browser Upload
  getImageKitAuth: () => request('/media/imagekit-auth'),
  uploadToImageKit: async (file, folder = '/Aud-products') => {
    if (file.size > 25 * 1024 * 1024) {
      throw new Error('File is larger than 25MB (ImageKit free plan limit). Please compress the video or paste a direct URL.');
    }

    const authRes = await request('/media/imagekit-auth');
    const { token, expire, signature, publicKey } = authRes.data;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', `${Date.now()}-${file.name}`);
    formData.append('publicKey', publicKey);
    formData.append('signature', signature);
    formData.append('expire', String(expire));
    formData.append('token', token);
    formData.append('folder', folder);

    const uploadRes = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
      method: 'POST',
      body: formData,
    });
    const rawText = await uploadRes.text();
    let uploaded = {};
    try {
      uploaded = JSON.parse(rawText);
    } catch {
      throw new Error(`ImageKit upload failed (${uploadRes.status} Bad Gateway). Try a smaller MP4 (<25MB) or retry.`);
    }
    if (!uploadRes.ok) {
      throw new Error(uploaded.message || `ImageKit upload failed (${uploadRes.status})`);
    }
    return uploaded.url;
  },
};
