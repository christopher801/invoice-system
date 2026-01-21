import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Container, Row, Col } from 'react-bootstrap';
import ProtectedRoute from './components/ProtectedRoute';
import NavigationBar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Main Pages
import Dashboard from './pages/dashboard/Dashboard';
import ClientList from './pages/clients/ClientList';
import ClientForm from './pages/clients/ClientForm';
import InvoiceList from './pages/invoices/InvoiceList';
import InvoiceForm from './pages/invoices/InvoiceForm';
import PaymentHistory from './pages/payments/PaymentHistory';

// Import Bootstrap CSS
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './styles/custom.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Protected Routes */}
          <Route path="/" element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/clients" element={
            <ProtectedRoute>
              <Layout>
                <ClientList />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/clients/new" element={
            <ProtectedRoute>
              <Layout>
                <ClientForm />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/clients/:id/edit" element={
            <ProtectedRoute>
              <Layout>
                <ClientForm />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/invoices" element={
            <ProtectedRoute>
              <Layout>
                <InvoiceList />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/invoices/new" element={
            <ProtectedRoute>
              <Layout>
                <InvoiceForm />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/invoices/:id/edit" element={
            <ProtectedRoute>
              <Layout>
                <InvoiceForm />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/payments" element={
            <ProtectedRoute>
              <Layout>
                <PaymentHistory />
              </Layout>
            </ProtectedRoute>
          } />
          
          {/* Redirect to dashboard for any other route */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

// Layout component for protected routes
const Layout = ({ children }) => {
  return (
    <>
      <NavigationBar />
      <Container fluid>
        <Row>
          <Col xs={2} className="p-0">
            <Sidebar />
          </Col>
          <Col xs={10} className="p-4">
            {children}
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default App;