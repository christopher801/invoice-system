const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
require('dotenv').config();

const authController = {
    register: async (req, res) => {
        try {
            const { name, email, password } = req.body;
            
            // Check if user exists
            const [existingUser] = await pool.query(
                'SELECT id FROM users WHERE email = ?',
                [email]
            );
            
            if (existingUser.length > 0) {
                return res.status(400).json({ message: 'User already exists' });
            }
            
            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);
            
            // Create user
            const [result] = await pool.query(
                'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
                [name, email, hashedPassword, 'admin']
            );
            
            // Generate token
            const token = jwt.sign(
                { id: result.insertId, email, role: 'admin' },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRE }
            );
            
            res.status(201).json({
                message: 'User registered successfully',
                token,
                user: { id: result.insertId, name, email, role: 'admin' }
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },
    
    login: async (req, res) => {
        try {
            const { email, password } = req.body;
            
            // Find user
            const [users] = await pool.query(
                'SELECT * FROM users WHERE email = ?',
                [email]
            );
            
            if (users.length === 0) {
                return res.status(401).json({ message: 'Invalid credentials' });
            }
            
            const user = users[0];
            
            // Verify password
            const isValidPassword = await bcrypt.compare(password, user.password);
            if (!isValidPassword) {
                return res.status(401).json({ message: 'Invalid credentials' });
            }
            
            // Generate token
            const token = jwt.sign(
                { id: user.id, email: user.email, role: user.role },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRE }
            );
            
            res.json({
                message: 'Login successful',
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },
    
    getProfile: async (req, res) => {
        try {
            const [users] = await pool.query(
                'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
                [req.user.id]
            );
            
            if (users.length === 0) {
                return res.status(404).json({ message: 'User not found' });
            }
            
            res.json(users[0]);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    }
};

module.exports = authController;