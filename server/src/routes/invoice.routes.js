const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoice.controller');
const authMiddleware = require('../middleware/auth.middleware');

// All routes require authentication and admin role
router.use(authMiddleware.verifyToken, authMiddleware.isAdmin);

router.get('/', invoiceController.getAllInvoices);
router.get('/dashboard', invoiceController.getDashboardStats);
router.get('/:id', invoiceController.getInvoiceById);
router.post('/', invoiceController.createInvoice);
router.put('/:id', invoiceController.updateInvoice);
router.delete('/:id', invoiceController.deleteInvoice);

module.exports = router;