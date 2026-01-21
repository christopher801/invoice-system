const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const authMiddleware = require('../middleware/auth.middleware');

// All routes require authentication and admin role
router.use(authMiddleware.verifyToken, authMiddleware.isAdmin);

router.get('/', paymentController.getAllPayments);
router.get('/invoice/:invoiceId', paymentController.getPaymentsByInvoice);
router.post('/', paymentController.createPayment);
router.delete('/:id', paymentController.deletePayment);

module.exports = router;