import { Router } from 'express';
import {
  createOrder,
  createRazorpayOrder,
  verifyRazorpayPayment,
  checkPincode,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  cancelMyOrder,
  requestReturnOrder,
} from '../controllers/orderController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.get('/check-pincode/:pincode', checkPincode);
router.post('/create-payment', protect, createRazorpayOrder);
router.post('/verify-payment', protect, verifyRazorpayPayment);
router.post('/', protect, createOrder);
router.get('/my', protect, getMyOrders);
router.post('/:orderId/cancel', protect, cancelMyOrder);
router.post('/:orderId/return', protect, requestReturnOrder);
router.get('/:orderId', getOrderById);
router.get('/', protect, adminOnly, getAllOrders);
router.patch('/:orderId/status', protect, adminOnly, updateOrderStatus);

export default router;
