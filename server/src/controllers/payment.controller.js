const pool = require('../config/db');

const paymentController = {
    // Create payment
    createPayment: async (req, res) => {
        try {
            const { invoice_id, amount, payment_date, payment_method, notes } = req.body;
            
            // Start transaction
            const connection = await pool.getConnection();
            await connection.beginTransaction();
            
            try {
                // Insert payment
                const [paymentResult] = await connection.query(
                    `INSERT INTO payments 
                    (invoice_id, amount, payment_date, payment_method, notes)
                    VALUES (?, ?, ?, ?, ?)`,
                    [invoice_id, amount, payment_date, payment_method, notes]
                );
                
                // Get total payments for this invoice
                const [payments] = await connection.query(
                    'SELECT SUM(amount) as total_paid FROM payments WHERE invoice_id = ?',
                    [invoice_id]
                );
                
                const totalPaid = payments[0].total_paid || 0;
                
                // Get invoice total
                const [invoices] = await connection.query(
                    'SELECT total FROM invoices WHERE id = ?',
                    [invoice_id]
                );
                
                if (invoices.length === 0) {
                    throw new Error('Invoice not found');
                }
                
                const invoiceTotal = invoices[0].total;
                
                // Update invoice status if fully paid
                let newStatus = 'UNPAID';
                if (totalPaid >= invoiceTotal) {
                    newStatus = 'PAID';
                }
                
                await connection.query(
                    'UPDATE invoices SET status = ? WHERE id = ?',
                    [newStatus, invoice_id]
                );
                
                // Commit transaction
                await connection.commit();
                connection.release();
                
                const [newPayment] = await pool.query(
                    'SELECT * FROM payments WHERE id = ?',
                    [paymentResult.insertId]
                );
                
                res.status(201).json({
                    payment: newPayment[0],
                    invoiceStatus: newStatus
                });
            } catch (error) {
                // Rollback transaction on error
                await connection.rollback();
                connection.release();
                throw error;
            }
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },
    
    // Get payments by invoice
    getPaymentsByInvoice: async (req, res) => {
        try {
            const [payments] = await pool.query(
                `SELECT p.*, i.invoice_number, i.total as invoice_total
                FROM payments p
                LEFT JOIN invoices i ON p.invoice_id = i.id
                WHERE p.invoice_id = ?
                ORDER BY p.payment_date DESC`,
                [req.params.invoiceId]
            );
            
            res.json(payments);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },
    
    // Get all payments
    getAllPayments: async (req, res) => {
        try {
            const [payments] = await pool.query(
                `SELECT p.*, 
                i.invoice_number, i.total as invoice_total,
                c.name as client_name
                FROM payments p
                LEFT JOIN invoices i ON p.invoice_id = i.id
                LEFT JOIN clients c ON i.client_id = c.id
                ORDER BY p.payment_date DESC`
            );
            
            res.json(payments);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },
    
    // Delete payment
    deletePayment: async (req, res) => {
        try {
            const [result] = await pool.query(
                'DELETE FROM payments WHERE id = ?',
                [req.params.id]
            );
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Payment not found' });
            }
            
            res.json({ message: 'Payment deleted successfully' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    }
};

module.exports = paymentController;