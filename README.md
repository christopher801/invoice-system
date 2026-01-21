🧾 Invoice Management System
A professional, full-featured invoice management system built with modern web technologies. Manage clients, create invoices, track payments, and monitor business finances.

https://img.shields.io/badge/React-18.2-blue
https://img.shields.io/badge/Node.js-16+-green
https://img.shields.io/badge/MariaDB-10.5+-orange
https://img.shields.io/badge/License-MIT-yellow

✨ Features
🔐 Authentication & Security
JWT-based authentication

Password hashing with bcrypt

Protected routes and API endpoints

Admin-only access control

👥 Client Management
Create, read, update, and delete clients

Client details with contact information

Search and filter capabilities

🧾 Invoice Management
Auto-generated invoice numbers

Add multiple items per invoice

Automatic calculations (subtotal, tax, total)

Invoice status tracking (PAID/UNPAID)

Print-ready invoice view

💰 Payment Management
Record payments against invoices

Automatic invoice status updates

Payment history tracking

Multiple payment methods support

📊 Dashboard
Real-time statistics and metrics

Revenue tracking and visualization

Recent invoices overview

Paid vs unpaid invoice breakdown

🚀 Tech Stack
Frontend
React.js with Vite - Modern frontend framework

Bootstrap 5 - Responsive UI components

React Router - Client-side routing

Axios - HTTP client for API calls

React Bootstrap - Bootstrap components for React

Backend
Node.js - JavaScript runtime

Express.js - Web application framework

MariaDB - Relational database

JWT - JSON Web Tokens for authentication

bcryptjs - Password hashing

📁 Project Structure
text
invoice-system/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── api/           # API service layer
│   │   ├── components/    # Reusable UI components
│   │   ├── context/       # React context (Auth)
│   │   ├── pages/         # Page components
│   │   └── styles/        # Custom CSS
│   └── package.json
│
├── server/                # Backend Node.js application
│   ├── src/
│   │   ├── config/       # Database configuration
│   │   ├── controllers/  # Request handlers
│   │   ├── middleware/   # Authentication middleware
│   │   ├── routes/       # API routes
│   │   └── utils/        # Helper functions
│   └── package.json
│
└── README.md             # This file
🛠️ Installation & Setup
Prerequisites
Node.js 16+ and npm/yarn

MariaDB 10.5+

Git

Step 1: Clone the Repository
bash
git clone https://github.com/christopher801/invoice-system.git
cd invoice-system
Step 2: Database Setup
bash
# Login to MariaDB
mysql -u root -p

# Create database and user
CREATE DATABASE invoice_system;
CREATE USER 'invoice_user'@'localhost' IDENTIFIED BY 'secure_password';
GRANT ALL PRIVILEGES ON invoice_system.* TO 'invoice_user'@'localhost';
FLUSH PRIVILEGES;

# Exit MariaDB
EXIT;
Step 3: Backend Setup
bash
cd server

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your database credentials

# Import database schema
mysql -u invoice_user -p invoice_system < database.sql

# Start backend server
npm run dev
# Server runs on http://localhost:5000
Step 4: Frontend Setup
bash
cd ../client

# Install dependencies
npm install

# Start development server
npm run dev
# Frontend runs on http://localhost:3000
Step 5: Default Login
Email: admin@invoice.com

Password: admin123

📖 API Documentation
Authentication Endpoints
text
POST    /api/auth/register     Register new user
POST    /api/auth/login        User login
GET     /api/auth/profile      Get user profile
Client Endpoints
text
GET     /api/clients           Get all clients
GET     /api/clients/:id       Get single client
POST    /api/clients           Create client
PUT     /api/clients/:id       Update client
DELETE  /api/clients/:id       Delete client
Invoice Endpoints
text
GET     /api/invoices          Get all invoices
GET     /api/invoices/dashboard  Dashboard statistics
GET     /api/invoices/:id      Get invoice with items
POST    /api/invoices          Create invoice
PUT     /api/invoices/:id      Update invoice
DELETE  /api/invoices/:id      Delete invoice
Payment Endpoints
text
GET     /api/payments          Get all payments
GET     /api/payments/invoice/:invoiceId  Payments by invoice
POST    /api/payments          Create payment
DELETE  /api/payments/:id      Delete payment
🧪 Database Schema
sql
-- Main tables
users           # User accounts and authentication
clients         # Client information
invoices        # Invoice headers
invoice_items   # Line items for invoices
payments        # Payment records
🎨 Screenshots
Dashboard
https://screenshots/dashboard.png

Invoice Creation
https://screenshots/invoice-create.png

Client Management
https://screenshots/clients.png

🔧 Development
Running Tests
bash
# Backend tests
cd server
npm test

# Frontend tests
cd client
npm test
Building for Production
bash
# Build frontend
cd client
npm run build

# Start production server
cd ../server
npm start
🤝 Contributing
Fork the repository

Create a feature branch (git checkout -b feature/AmazingFeature)

Commit changes (git commit -m 'Add AmazingFeature')

Push to branch (git push origin feature/AmazingFeature)

Open a Pull Request

📝 License
This project is licensed under the MIT License - see the LICENSE file for details.

🙏 Acknowledgments
React - A JavaScript library for building user interfaces

Bootstrap - The most popular CSS framework

Express - Fast, unopinionated web framework for Node.js

MariaDB - Open source relational database

📞 Support
For support, email support@invoice-system.com or open an issue in the GitHub repository.

📊 Project Status
Active Development - This project is currently in active development. New features and improvements are being added regularly.

Made with ❤️ by [christopher]

⚡ Quick Start (One-Liner)
bash
git clone https://github.com/christopher/invoice-system.git && cd invoice-system && cd server && npm install && cp .env.example .env && cd ../client && npm install && echo "Setup complete! Run 'npm run dev' in server/ and client/ directories"
🌐 Live Demo
Demo Link | Admin Dashboard

📈 Performance Metrics
Page Load Time: < 2s

API Response Time: < 100ms

Database Queries: Optimized with indexes

Bundle Size: < 500KB gzipped

🔒 Security Features
JWT token expiration

Password strength validation

SQL injection protection

XSS protection

CORS configuration

Input sanitization

🚀 Deployment
Docker Deployment (Optional)
dockerfile
# Dockerfile for backend
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["node", "src/server.js"]
Cloud Deployment
Vercel for frontend

Railway or Heroku for backend

PlanetScale or AWS RDS for database

📚 Documentation
API Documentation

Database Schema

Frontend Components

Deployment Guide

🐛 Troubleshooting
Common Issues
Database Connection Failed

Check MariaDB service status

Verify credentials in .env file

Ensure database exists

CORS Errors

Ensure backend is running on port 5000

Check CORS configuration

Verify proxy settings in vite.config.js

JWT Authentication Issues

Clear browser local storage

Check token expiration

Verify JWT secret in .env

Build Errors

Clear node_modules and reinstall

Check Node.js version compatibility

Update dependencies

Debug Commands
bash
# Check backend logs
cd server && npm run dev

# Check frontend logs
cd client && npm run dev

# Database connection test
mysql -u username -p database_name -e "SELECT 1"
🔄 Changelog
v1.0.0 (Initial Release)
✅ User authentication with JWT

✅ Complete CRUD for clients

✅ Invoice creation and management

✅ Payment tracking system

✅ Responsive dashboard

✅ Professional UI with Bootstrap

Upcoming Features
PDF invoice generation

Email notifications

Multi-currency support

Recurring invoices

Advanced reporting

Client portal

Mobile app

🌟 Star History
https://api.star-history.com/svg?repos=yourusername/invoice-system&type=Date

📊 GitHub Stats
https://img.shields.io/github/stars/christopher801/invoice-system?style=social
https://img.shields.io/github/forks/christopher801/invoice-system?style=social
https://img.shields.io/github/issues/christopher801/invoice-system
https://img.shields.io/github/issues-pr/christopher801/invoice-system

⭐ If you find this project useful, please give it a star! ⭐
