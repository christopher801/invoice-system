const pool = require('../config/db');

const clientController = {
    // Create client
    createClient: async (req, res) => {
        try {
            const { name, email, phone, address, city, state, zip_code, country } = req.body;
            
            const [result] = await pool.query(
                `INSERT INTO clients 
                (name, email, phone, address, city, state, zip_code, country) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [name, email, phone, address, city, state, zip_code, country]
            );
            
            const [newClient] = await pool.query(
                'SELECT * FROM clients WHERE id = ?',
                [result.insertId]
            );
            
            res.status(201).json(newClient[0]);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },
    
    // Get all clients
    getAllClients: async (req, res) => {
        try {
            const [clients] = await pool.query('SELECT * FROM clients ORDER BY name');
            res.json(clients);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },
    
    // Get single client
    getClientById: async (req, res) => {
        try {
            const [clients] = await pool.query(
                'SELECT * FROM clients WHERE id = ?',
                [req.params.id]
            );
            
            if (clients.length === 0) {
                return res.status(404).json({ message: 'Client not found' });
            }
            
            res.json(clients[0]);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },
    
    // Update client
    updateClient: async (req, res) => {
        try {
            const { name, email, phone, address, city, state, zip_code, country } = req.body;
            
            const [result] = await pool.query(
                `UPDATE clients SET 
                name = ?, email = ?, phone = ?, address = ?, 
                city = ?, state = ?, zip_code = ?, country = ? 
                WHERE id = ?`,
                [name, email, phone, address, city, state, zip_code, country, req.params.id]
            );
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Client not found' });
            }
            
            const [updatedClient] = await pool.query(
                'SELECT * FROM clients WHERE id = ?',
                [req.params.id]
            );
            
            res.json(updatedClient[0]);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },
    
    // Delete client
    deleteClient: async (req, res) => {
        try {
            const [result] = await pool.query(
                'DELETE FROM clients WHERE id = ?',
                [req.params.id]
            );
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Client not found' });
            }
            
            res.json({ message: 'Client deleted successfully' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    }
};

module.exports = clientController;