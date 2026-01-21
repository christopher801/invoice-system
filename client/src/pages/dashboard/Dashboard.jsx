import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { invoiceAPI } from '../../api/axios';
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Table, 
  Badge,
  Spinner 
} from 'react-bootstrap';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await invoiceAPI.getDashboardStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <Spinner animation="border" />
      </Container>
    );
  }

  return (
    <Container fluid>
      <h2 className="mb-4">Dashboard</h2>
      
      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={3} className="mb-3">
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Total Invoices</Card.Title>
              <h2 className="text-primary">{stats.totalInvoices}</h2>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} className="mb-3">
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Paid Invoices</Card.Title>
              <h2 className="text-success">{stats.paidInvoices}</h2>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} className="mb-3">
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Unpaid Invoices</Card.Title>
              <h2 className="text-warning">{stats.unpaidInvoices}</h2>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} className="mb-3">
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Total Revenue</Card.Title>
              <h2 className="text-success">
                ${parseFloat(stats.totalRevenue).toFixed(2)}
              </h2>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent Invoices */}
      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Recent Invoices</h5>
          <Link to="/invoices" className="btn btn-primary btn-sm">
            View All
          </Link>
        </Card.Header>
        <Card.Body>
          <Table hover responsive>
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Client</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentInvoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td>
                    <Link to={`/invoices/${invoice.id}`} className="text-decoration-none">
                      {invoice.invoice_number}
                    </Link>
                  </td>
                  <td>{invoice.client_name}</td>
                  <td>{new Date(invoice.issue_date).toLocaleDateString()}</td>
                  <td>{new Date(invoice.due_date).toLocaleDateString()}</td>
                  <td>${parseFloat(invoice.total).toFixed(2)}</td>
                  <td>
                    <Badge bg={invoice.status === 'PAID' ? 'success' : 'warning'}>
                      {invoice.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Dashboard;