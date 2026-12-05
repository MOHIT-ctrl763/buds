const rawBase = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? '/api' : 'https://buds-backend.onrender.com/api')
).replace(/\/+$/, '');
const API_BASE = rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`;

const FRESH_MS = 10 * 1000; // Revalidate in background if older than 10s
const STALE_MS = 24 * 60 * 60 * 1000; // Serve persisted data instantly for up to 24h while revalidating
const memCache = new Map();
const inFlight = new Map();
const listeners = new Map();

export function optimizeImageUrl(url, width = 900) {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('ik.imagekit.io')) return url;
  if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(url)) return url;
  if (url.includes('tr=')) return url;
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}tr=w-${width},q-80,f-auto`;
}

function transformProductImages(p) {
  if (!p || typeof p !== 'object') return p;
  return {
    ...p,
    image: optimizeImageUrl(p.image, 900),
    images: Array.isArray(p.images) ? p.images.map((u) => optimizeImageUrl(u, 900)) : p.images,
    highlightImages: Array.isArray(p.highlightImages)
      ? p.highlightImages.map((u) => optimizeImageUrl(u, 1100))
      : p.highlightImages,
  };
}

function transformResponse(path, data) {
  if (!data || typeof data !== 'object') return data;
  if (path.startsWith('/products/') && data.data && !Array.isArray(data.data)) {
    return { ...data, data: transformProductImages(data.data) };
  }
  if (path.startsWith('/products') && Array.isArray(data.data)) {
    return { ...data, data: data.data.map(transformProductImages) };
  }
  if (path === '/carousel' && Array.isArray(data.data)) {
    return {
      ...data,
      data: data.data.map((s) => ({ ...s, image: optimizeImageUrl(s.image, 1400) })),
    };
  }
  return data;
}

function readCachedEntry(key) {
  const mem = memCache.get(key);
  if (mem) return mem;
  try {
    const raw = localStorage.getItem(`aud_swr:${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    memCache.set(key, parsed);
    return parsed;
  } catch {
    return null;
  }
}

function notifyListeners(key, data) {
  const subs = listeners.get(key);
  if (!subs) return;
  subs.forEach((cb) => {
    try {
      cb(data);
    } catch {
      // ignore subscriber errors
    }
  });
}

function writeCachedEntry(key, data) {
  const entry = { ts: Date.now(), data };
  memCache.set(key, entry);
  try {
    localStorage.setItem(`aud_swr:${key}`, JSON.stringify(entry));
  } catch {
    // ignore storage quota errors
  }
  notifyListeners(key, data);
}

function invalidateCache(key) {
  memCache.delete(key);
  try {
    localStorage.removeItem(`aud_swr:${key}`);
  } catch {
    // ignore
  }
}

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

function fetchAndCache(path) {
  if (inFlight.has(path)) return inFlight.get(path);
  const promise = request(path)
    .then((raw) => {
      const transformed = transformResponse(path, raw);
      writeCachedEntry(path, transformed);
      return transformed;
    })
    .finally(() => {
      inFlight.delete(path);
    });
  inFlight.set(path, promise);
  return promise;
}

async function cachedGet(path) {
  const cached = readCachedEntry(path);
  const age = cached ? Date.now() - cached.ts : Infinity;

  if (cached && age < FRESH_MS) {
    return cached.data;
  }

  if (cached && age < STALE_MS) {
    fetchAndCache(path).catch(() => {});
    return cached.data;
  }

  return fetchAndCache(path);
}

function authPost(path, payload) {
  const token = localStorage.getItem('rocko_customer_token') || '';
  return request(path, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: JSON.stringify(payload),
  });
}

export const api = {
  getCached: (path) => {
    const entry = readCachedEntry(path);
    return entry && Date.now() - entry.ts < STALE_MS ? entry.data : null;
  },
  subscribe: (path, cb) => {
    if (!listeners.has(path)) listeners.set(path, new Set());
    listeners.get(path).add(cb);
    return () => listeners.get(path)?.delete(cb);
  },
  bootstrap: () => {
    if (inFlight.has('/bootstrap')) return inFlight.get('/bootstrap');
    const promise = request('/bootstrap')
      .then((res) => {
        const d = res?.data;
        if (d) {
          if (Array.isArray(d.products)) {
            writeCachedEntry('/products', transformResponse('/products', { success: true, count: d.products.length, data: d.products }));
          }
          if (Array.isArray(d.carousel)) {
            writeCachedEntry('/carousel', transformResponse('/carousel', { success: true, count: d.carousel.length, data: d.carousel }));
          }
          if (Array.isArray(d.videos)) {
            writeCachedEntry('/videos', { success: true, count: d.videos.length, data: d.videos });
          }
          if (d.settings) {
            writeCachedEntry('/settings', { success: true, data: d.settings });
          }
        }
        return res;
      })
      .finally(() => {
        inFlight.delete('/bootstrap');
      });
    inFlight.set('/bootstrap', promise);
    return promise;
  },
  getProducts: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return cachedGet(`/products${query ? `?${query}` : ''}`);
  },
  getProductById: async (id) => {
    const path = `/products/${id}`;
    const direct = readCachedEntry(path);
    if (direct && Date.now() - direct.ts < STALE_MS) {
      if (Date.now() - direct.ts >= FRESH_MS) fetchAndCache(path).catch(() => {});
      return direct.data;
    }
    const listCached = readCachedEntry('/products');
    if (listCached && Date.now() - listCached.ts < STALE_MS && Array.isArray(listCached.data?.data)) {
      const found = listCached.data.data.find((p) => p.id === id);
      if (found) {
        fetchAndCache(path).catch(() => {});
        return { success: true, data: found };
      }
    }
    return fetchAndCache(path);
  },
  validatePromo: (code, subtotal) =>
    request('/promos/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal }),
    }),
  createOrder: (payload) => authPost('/orders', payload),
  createPaymentOrder: (payload) => authPost('/orders/create-payment', payload),
  verifyPaymentOrder: (payload) => authPost('/orders/verify-payment', payload),
  checkPincode: (pincode) => request(`/orders/check-pincode/${encodeURIComponent(pincode)}`),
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
  getVideos: () => cachedGet('/videos'),
  getCarousel: () => cachedGet('/carousel'),
  getSettings: () => cachedGet('/settings'),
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
    cachedGet(`/reviews/${encodeURIComponent(productId)}`),
  submitProductReview: async (productId, payload) => {
    const token = localStorage.getItem('rocko_customer_token') || '';
    const res = await request(`/reviews/${encodeURIComponent(productId)}`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify(payload),
    });
    invalidateCache(`/reviews/${encodeURIComponent(productId)}`);
    invalidateCache(`/products/${productId}`);
    invalidateCache('/products');
    return res;
  },
};
