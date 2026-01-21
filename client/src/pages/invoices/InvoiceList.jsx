import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { invoiceAPI } from '../../api/axios';
import { 
  Container, 
  Row, 
  Col, 
  Table, 
  Button, 
  Badge,
  Spinner,
  Alert,
  Modal,
  Dropdown,
  Form,
  Card  // Added Card import
} from 'react-bootstrap';

const InvoiceList = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const response = await invoiceAPI.getAll();
      setInvoices(response.data);
      setError('');
    } catch (error) {
      setError('Failed to fetch invoices');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (invoice) => {
    setSelectedInvoice(invoice);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    try {
      await invoiceAPI.delete(selectedInvoice.id);
      setInvoices(invoices.filter(invoice => invoice.id !== selectedInvoice.id));
      setShowDeleteModal(false);
      setSelectedInvoice(null);
    } catch (error) {
      console.error('Failed to delete invoice:', error);
    }
  };

  const filteredInvoices = invoices.filter(invoice => {
    if (statusFilter === 'ALL') return true;
    return invoice.status === statusFilter;
  });

  const getStatusBadge = (status) => {
    const variants = {
      PAID: 'success',
      UNPAID: 'warning',
      OVERDUE: 'danger'
    };
    
    return (
      <Badge bg={variants[status] || 'secondary'}>
        {status}
      </Badge>
    );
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
      <Row className="mb-4 align-items-center">
        <Col>
          <h2>Invoices</h2>
        </Col>
        <Col className="text-end">
          <Button as={Link} to="/invoices/new" variant="primary" className="me-2">
            <i className="bi bi-plus-lg me-1"></i>
            Create Invoice
          </Button>
          
          <Dropdown>
            <Dropdown.Toggle variant="outline-secondary">
              Status: {statusFilter === 'ALL' ? 'All' : statusFilter}
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item onClick={() => setStatusFilter('ALL')}>All</Dropdown.Item>
              <Dropdown.Item onClick={() => setStatusFilter('PAID')}>Paid</Dropdown.Item>
              <Dropdown.Item onClick={() => setStatusFilter('UNPAID')}>Unpaid</Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card>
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
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((invoice) => (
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
                  <td>{getStatusBadge(invoice.status)}</td>
                  <td>
                    <Button
                      as={Link}
                      to={`/invoices/${invoice.id}`}
                      variant="outline-info"
                      size="sm"
                      className="me-2"
                    >
                      <i className="bi bi-eye"></i>
                    </Button>
                    <Button
                      as={Link}
                      to={`/invoices/${invoice.id}/edit`}
                      variant="outline-primary"
                      size="sm"
                      className="me-2"
                    >
                      <i className="bi bi-pencil"></i>
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleDeleteClick(invoice)}
                    >
                      <i className="bi bi-trash"></i>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete invoice "{selectedInvoice?.invoice_number}"?
          This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default InvoiceList;