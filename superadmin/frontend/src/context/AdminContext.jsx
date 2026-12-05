import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { adminApi } from '../lib/adminApi';

const AdminContext = createContext();

function normalizeOverview(data) {
  return {
    products: data.products || [],
    orders: data.orders || [],
    users: data.users || [],
    promos: data.promos || [],
    inquiries: (data.inquiries || []).map((i) => ({ ...i, id: i._id || i.id })),
    subscribers: (data.subscribers || []).map((s) => ({
      ...s,
      subscribedAt: s.createdAt ? s.createdAt.slice(0, 10) : s.subscribedAt || '',
    })),
    videos: data.videos || [],
    auditLogs: (data.auditLogs || []).map((l) => ({
      ...l,
      id: l._id || l.id,
      timestamp: l.createdAt || l.timestamp,
    })),
    settings: data.settings || null,
    carouselSlides: (data.carouselSlides || []).map((s) => ({ ...s, id: s._id || s.id })),
    reviews: (data.reviews || []).map((r) => ({ ...r, id: r._id || r.id })),
  };
}

export const AdminProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(localStorage.getItem('rocko_superadmin_token'))
  );
  const [adminUser, setAdminUser] = useState({
    name: 'Mohit Porwal',
    email: 'mohit@Aud-audio.com',
    role: 'superadmin',
  });
  const [loading, setLoading] = useState(false);

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [promos, setPromos] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [videos, setVideos] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [settings, setSettings] = useState(null);
  const [carouselSlides, setCarouselSlides] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [toast, setToast] = useState(null);

  const notify = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3200);
  };

  const refreshData = useCallback(async () => {
    if (!localStorage.getItem('rocko_superadmin_token')) return;
    setLoading(true);
    try {
      const [meRes, overviewRes] = await Promise.all([
        adminApi.getMe(),
        adminApi.getOverview(),
      ]);
      if (meRes.user) setAdminUser(meRes.user);
      const norm = normalizeOverview(overviewRes.data);
      setProducts(norm.products);
      setOrders(norm.orders);
      setUsers(norm.users);
      setPromos(norm.promos);
      setInquiries(norm.inquiries);
      setSubscribers(norm.subscribers);
      setVideos(norm.videos);
      setAuditLogs(norm.auditLogs);
      setSettings(norm.settings);
      setCarouselSlides(norm.carouselSlides);
      setReviews(norm.reviews);
      setIsAuthenticated(true);
    } catch {
      localStorage.removeItem('rocko_superadmin_token');
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const login = async (email, password) => {
    const res = await adminApi.login(email, password);
    localStorage.setItem('rocko_superadmin_token', res.token);
    setAdminUser(res.user);
    setIsAuthenticated(true);
    await refreshData();
  };

  const logout = () => {
    localStorage.removeItem('rocko_superadmin_token');
    setIsAuthenticated(false);
  };

  // Product actions
  const addProduct = async (productData) => {
    try {
      await adminApi.createProduct(productData);
      await refreshData();
      notify(`Product "${productData.name}" added to catalog`);
      return true;
    } catch (err) {
      notify(err.message);
      throw err;
    }
  };

  const updateProduct = async (id, updates) => {
    try {
      await adminApi.updateProduct(id, updates);
      await refreshData();
      notify('Product updated');
      return true;
    } catch (err) {
      notify(err.message);
      throw err;
    }
  };

  const removeProduct = async (id) => {
    try {
      await adminApi.deleteProduct(id);
      await refreshData();
      notify('Product removed');
    } catch (err) {
      notify(err.message);
    }
  };

  // Order actions
  const updateOrderStatus = async (orderId, status) => {
    try {
      await adminApi.updateOrderStatus(orderId, status);
      await refreshData();
      notify(`Order ${orderId} marked as ${status}`);
    } catch (err) {
      notify(err.message);
    }
  };

  const updateOrderShipping = async (orderId, payload) => {
    try {
      await adminApi.updateOrderShipping(orderId, payload);
      await refreshData();
      notify(`Shipping & tracking updated for ${orderId}`);
    } catch (err) {
      notify(err.message);
    }
  };

  const updatePaymentStatus = async (orderId, paymentStatus) => {
    try {
      await adminApi.updatePaymentStatus(orderId, paymentStatus);
      await refreshData();
      notify(`Payment updated for ${orderId}`);
    } catch (err) {
      notify(err.message);
    }
  };

  const deleteOrder = async (orderId) => {
    try {
      await adminApi.deleteOrder(orderId);
      await refreshData();
      notify(`Order ${orderId} deleted`);
    } catch (err) {
      notify(err.message);
    }
  };

  const updateReturnStatus = async (orderId, status, adminNote = '') => {
    try {
      await adminApi.updateReturnStatus(orderId, status, adminNote);
      await refreshData();
      notify(`Return request ${status} for ${orderId}`);
    } catch (err) {
      notify(err.message);
    }
  };

  // User actions
  const createUser = async (payload) => {
    try {
      await adminApi.createUser(payload);
      await refreshData();
      notify(`Account created for ${payload.email}`);
      return true;
    } catch (err) {
      notify(err.message);
      throw err;
    }
  };

  const updateUserRole = async (userId, role) => {
    try {
      await adminApi.updateUserRole(userId, role);
      await refreshData();
      notify(`User role updated to ${role}`);
    } catch (err) {
      notify(err.message);
    }
  };

  const toggleUserStatus = async (userId) => {
    try {
      await adminApi.toggleUserStatus(userId);
      await refreshData();
      notify('User account status updated');
    } catch (err) {
      notify(err.message);
    }
  };

  const deleteUser = async (userId) => {
    try {
      await adminApi.deleteUser(userId);
      await refreshData();
      notify('User deleted');
    } catch (err) {
      notify(err.message);
    }
  };

  const updateSettings = async (payload) => {
    try {
      await adminApi.updateSettings(payload);
      await refreshData();
      notify('Store settings saved');
    } catch (err) {
      notify(err.message);
    }
  };

  const addCarouselSlide = async (payload) => {
    try {
      await adminApi.createCarouselSlide(payload);
      await refreshData();
      notify(`Carousel slide "${payload.title}" added`);
    } catch (err) {
      notify(err.message);
    }
  };

  const updateCarouselSlide = async (id, payload) => {
    try {
      await adminApi.updateCarouselSlide(id, payload);
      await refreshData();
      notify('Carousel slide updated');
    } catch (err) {
      notify(err.message);
    }
  };

  const toggleCarouselSlide = async (id) => {
    try {
      await adminApi.toggleCarouselSlide(id);
      await refreshData();
    } catch (err) {
      notify(err.message);
    }
  };

  const deleteCarouselSlide = async (id) => {
    try {
      await adminApi.deleteCarouselSlide(id);
      await refreshData();
      notify('Carousel slide deleted');
    } catch (err) {
      notify(err.message);
    }
  };

  // Promo actions
  const addPromo = async (promo) => {
    try {
      await adminApi.createPromo(promo);
      await refreshData();
      notify(`Promo code ${promo.code.toUpperCase()} created`);
    } catch (err) {
      notify(err.message);
    }
  };

  const togglePromo = async (code) => {
    try {
      await adminApi.togglePromo(code);
      await refreshData();
    } catch (err) {
      notify(err.message);
    }
  };

  const deletePromo = async (code) => {
    try {
      await adminApi.deletePromo(code);
      await refreshData();
      notify(`Promo ${code} removed`);
    } catch (err) {
      notify(err.message);
    }
  };

  // Inquiry actions
  const updateInquiryStatus = async (id, status) => {
    try {
      await adminApi.updateInquiryStatus(id, status);
      await refreshData();
      notify('Inquiry updated');
    } catch (err) {
      notify(err.message);
    }
  };

  // Video CMS actions
  const addVideo = async (video) => {
    try {
      await adminApi.createVideo(video);
      await refreshData();
      notify(`Video reel "${video.title}" added`);
    } catch (err) {
      notify(err.message);
    }
  };

  const toggleVideo = async (id) => {
    try {
      await adminApi.toggleVideo(id);
      await refreshData();
    } catch (err) {
      notify(err.message);
    }
  };

  const removeVideo = async (id) => {
    try {
      await adminApi.deleteVideo(id);
      await refreshData();
      notify('Video reel removed');
    } catch (err) {
      notify(err.message);
    }
  };

  // Newsletter actions
  const removeSubscriber = async (email) => {
    try {
      await adminApi.deleteSubscriber(email);
      await refreshData();
      notify('Subscriber removed');
    } catch (err) {
      notify(err.message);
    }
  };

  const addReview = async (payload) => {
    const res = await adminApi.createReview(payload);
    await refreshData();
    notify('Review added and product rating updated');
    return res.data;
  };

  const updateReviewStatus = async (id, status) => {
    await adminApi.updateReviewStatus(id, status);
    await refreshData();
    notify(`Review marked as ${status}`);
  };

  const removeReview = async (id) => {
    await adminApi.deleteReview(id);
    await refreshData();
    notify('Review deleted');
  };

  const resetDemoData = () => {
    refreshData();
    notify('Synced latest data from MongoDB');
  };

  return (
    <AdminContext.Provider
      value={{
        isAuthenticated,
        adminUser,
        loading,
        login,
        logout,
        products,
        addProduct,
        updateProduct,
        removeProduct,
        orders,
        updateOrderStatus,
        updateOrderShipping,
        updatePaymentStatus,
        updateReturnStatus,
        deleteOrder,
        users,
        createUser,
        updateUserRole,
        toggleUserStatus,
        deleteUser,
        promos,
        addPromo,
        togglePromo,
        deletePromo,
        inquiries,
        updateInquiryStatus,
        videos,
        addVideo,
        toggleVideo,
        removeVideo,
        subscribers,
        removeSubscriber,
        auditLogs,
        settings,
        updateSettings,
        carouselSlides,
        addCarouselSlide,
        updateCarouselSlide,
        toggleCarouselSlide,
        deleteCarouselSlide,
        reviews,
        addReview,
        updateReviewStatus,
        removeReview,
        resetDemoData,
      }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#111113] text-white px-4 py-3 rounded-xl shadow-2xl border border-zinc-800 flex items-center gap-2.5 text-xs font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>{toast}</span>
        </div>
      )}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => useContext(AdminContext);
