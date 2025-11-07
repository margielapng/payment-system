import express from 'express';
import csurf from 'csurf';
import {
  createPayment,
  getMyPayments,
  getAllPayments,
  verifyPayment,
  submitToSwift
} from '../controllers/paymentController.js';
import { protect, authorize } from '../middleware/auth.js';
import { paymentValidation } from '../middleware/validation.js';

const router = express.Router();
const csrfProtection = csurf({ cookie: true });

// Customer routes
router.post(
  '/',
  protect,
  authorize('customer'),
  csrfProtection,
  paymentValidation,
  createPayment
);

router.get(
  '/my-payments',
  protect,
  authorize('customer'),
  csrfProtection,
  getMyPayments
);

// Employee routes
router.get(
  '/all',
  protect,
  authorize('employee'),
  csrfProtection,
  getAllPayments
);

router.put(
  '/:id/verify',
  protect,
  authorize('employee'),
  csrfProtection,
  verifyPayment
);

router.post(
  '/submit-swift',
  protect,
  authorize('employee'),
  csrfProtection,
  submitToSwift
);

export default router;
