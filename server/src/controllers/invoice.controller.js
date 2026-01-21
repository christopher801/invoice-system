const pool = require('../config/db');
const generateInvoiceNumber = require('../utils/generateInvoiceNumber');

const invoiceController = {
    // Create invoice
    createInvoice: async (req, res) => {
        try {
            const { 
                client_id, 
                issue_date, 
                due_date, 
                status, 
                subtotal, 
                tax, 
                total, 
                notes, 
                items 
            } = req.body;
            
            // Start transaction
            const connection = await pool.getConnection();
            await connection.beginTransaction();
            
            try {
                // Generate invoice number
                const invoiceNumber = await generateInvoiceNumber();
                
                // Insert invoice
                const [invoiceResult] = await connection.query(
                    `INSERT INTO invoices 
                    (invoice_number, client_id, issue_date, due_date, status, subtotal, tax, total, notes)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [invoiceNumber, client_id, issue_date, due_date, status || 'UNPAID', 
                     subtotal, tax || 0, total, notes]
                );
                
                const invoiceId = invoiceResult.insertId;
                
                // Insert invoice items
                if (items && items.length > 0) {
                    for (const item of items) {
                        await connection.query(
                            `INSERT INTO invoice_items 
                            (invoice_id, description, quantity, price, total)
                            VALUES (?, ?, ?, ?, ?)`,
                            [invoiceId, item.description, item.quantity, item.price, item.total]
                        );
                    }
                }
                
                // Commit transaction
                await connection.commit();
                connection.release();
                
                // Get complete invoice with items
                const [invoices] = await pool.query(
                    `SELECT i.*, 
                    c.name as client_name, c.email as client_email, 
                    c.phone as client_phone, c.address as client_address
                    FROM invoices i
                    LEFT JOIN clients c ON i.client_id = c.id
                    WHERE i.id = ?`,
                    [invoiceId]
                );
                
                const [invoiceItems] = await pool.query(
                    'SELECT * FROM invoice_items WHERE invoice_id = ?',
                    [invoiceId]
                );
                
                const invoiceData = {
                    ...invoices[0],
                    items: invoiceItems
                };
                
                res.status(201).json(invoiceData);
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
    
    // Get all invoices
    getAllInvoices: async (req, res) => {
        try {
            const [invoices] = await pool.query(
                `SELECT i.*, 
                c.name as client_name, c.email as client_email 
                FROM invoices i
                LEFT JOIN clients c ON i.client_id = c.id
                ORDER BY i.issue_date DESC`
            );
            res.json(invoices);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },
    
    // Get single invoice with items
    getInvoiceById: async (req, res) => {
        try {
            const [invoices] = await pool.query(
                `SELECT i.*, 
                c.name as client_name, c.email as client_email, 
                c.phone as client_phone, c.address as client_address,
                c.city as client_city, c.state as client_state,
                c.zip_code as client_zip, c.country as client_country
                FROM invoices i
                LEFT JOIN clients c ON i.client_id = c.id
                WHERE i.id = ?`,
                [req.params.id]
            );
            
            if (invoices.length === 0) {
                return res.status(404).json({ message: 'Invoice not found' });
            }
            
            const [items] = await pool.query(
                'SELECT * FROM invoice_items WHERE invoice_id = ?',
                [req.params.id]
            );
            
            const invoiceData = {
                ...invoices[0],
                items: items
            };
            
            res.json(invoiceData);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },
    
    // Update invoice
    updateInvoice: async (req, res) => {
        try {
            const { 
                client_id, 
                issue_date, 
                due_date, 
                status, 
                subtotal, 
                tax, 
                total, 
                notes, 
                items 
            } = req.body;
            
            const [result] = await pool.query(
                `UPDATE invoices SET 
                client_id = ?, issue_date = ?, due_date = ?, status = ?, 
                subtotal = ?, tax = ?, total = ?, notes = ?
                WHERE id = ?`,
                [client_id, issue_date, due_date, status, subtotal, tax, total, notes, req.params.id]
            );
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Invoice not found' });
            }
            
            res.json({ message: 'Invoice updated successfully' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },
    
    // Delete invoice
    deleteInvoice: async (req, res) => {
        try {
            const [result] = await pool.query(
                'DELETE FROM invoices WHERE id = ?',
                [req.params.id]
            );
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Invoice not found' });
            }
            
            res.json({ message: 'Invoice deleted successfully' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },
    
    // Get dashboard statistics
    getDashboardStats: async (req, res) => {
        try {
            const [totalInvoices] = await pool.query(
                'SELECT COUNT(*) as count FROM invoices'
            );
            
            const [paidInvoices] = await pool.query(
                `SELECT COUNT(*) as count FROM invoices WHERE status = 'PAID'`
            );
            
            const [unpaidInvoices] = await pool.query(
                `SELECT COUNT(*) as count FROM invoices WHERE status = 'UNPAID'`
            );
            
            const [totalRevenue] = await pool.query(
                "SELECT SUM(total) as revenue FROM invoices WHERE status = 'PAID'"
            );
            
            const [recentInvoices] = await pool.query(
                `SELECT i.*, c.name as client_name 
                FROM invoices i
                LEFT JOIN clients c ON i.client_id = c.id
                ORDER BY i.created_at DESC LIMIT 5`
            );
            
            res.json({
                totalInvoices: totalInvoices[0].count,
                paidInvoices: paidInvoices[0].count,
                unpaidInvoices: unpaidInvoices[0].count,
                totalRevenue: totalRevenue[0].revenue || 0,
                recentInvoices
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    }
};

module.exports = invoiceController;