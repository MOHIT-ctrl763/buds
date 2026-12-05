import { Router } from 'express';
import { adminLogin, getAdminMe } from '../controllers/authController.js';
import {
  getOverview,
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  listOrders,
  updateOrderStatus,
  updateOrderShipping,
  updatePaymentStatus,
  updateReturnStatus,
  deleteOrder,
  createUser,
  updateUserRole,
  toggleUserStatus,
  deleteUser,
  createPromo,
  togglePromo,
  deletePromo,
  updateInquiryStatus,
  createVideo,
  toggleVideo,
  deleteVideo,
  deleteSubscriber,
  getAuditLogs,
  updateSettings,
  createCarouselSlide,
  updateCarouselSlide,
  toggleCarouselSlide,
  deleteCarouselSlide,
  createReview,
  updateReviewStatus,
  deleteReview,
} from '../controllers/adminController.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { getImageKitAuth, deleteMediaByUrl } from '../controllers/mediaController.js';

const router = Router();

// Public admin login
router.post('/auth/login', adminLogin);

// Protected Super Admin routes
router.use(protect, requireAdmin);

router.get('/auth/me', getAdminMe);
router.get('/overview', getOverview);

// Products
router.get('/products', listProducts);
router.post('/products', createProduct);
router.patch('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

// Orders
router.get('/orders', listOrders);
router.patch('/orders/:orderId/status', updateOrderStatus);
router.patch('/orders/:orderId/shipping', updateOrderShipping);
router.patch('/orders/:orderId/payment', updatePaymentStatus);
router.patch('/orders/:orderId/return', updateReturnStatus);
router.delete('/orders/:orderId', deleteOrder);

// Users
router.post('/users', createUser);
router.patch('/users/:id/role', updateUserRole);
router.patch('/users/:id/status', toggleUserStatus);
router.delete('/users/:id', deleteUser);

// Store Settings
router.patch('/settings', updateSettings);

// Hero Carousel CMS
router.post('/carousel', createCarouselSlide);
router.patch('/carousel/:id', updateCarouselSlide);
router.patch('/carousel/:id/toggle', toggleCarouselSlide);
router.delete('/carousel/:id', deleteCarouselSlide);

// Promos
router.post('/promos', createPromo);
router.patch('/promos/:code/toggle', togglePromo);
router.delete('/promos/:code', deletePromo);

// Inquiries
router.patch('/inquiries/:id/status', updateInquiryStatus);

// Videos CMS
router.post('/videos', createVideo);
router.patch('/videos/:id/toggle', toggleVideo);
router.delete('/videos/:id', deleteVideo);

// Newsletter
router.delete('/subscribers/:email', deleteSubscriber);

// Reviews
router.post('/reviews', createReview);
router.patch('/reviews/:id/status', updateReviewStatus);
router.delete('/reviews/:id', deleteReview);

// Audit Logs
router.get('/audit-logs', getAuditLogs);

// ImageKit Media Auth & Delete
router.get('/media/imagekit-auth', getImageKitAuth);
router.post('/media/delete', deleteMediaByUrl);

export default router;
