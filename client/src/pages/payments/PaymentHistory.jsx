import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { paymentAPI, invoiceAPI } from '../../api/axios';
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
  Card,
  Form 
} from 'react-bootstrap';

const PaymentHistory = () => {
  const [payments, setPayments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  
  const [newPayment, setNewPayment] = useState({
    invoice_id: '',
    amount: 0,
    payment_date: new Date().toISOString().split('T')[0],
    payment_method: 'CASH',
    notes: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [paymentsRes, invoicesRes] = await Promise.all([
        paymentAPI.getAll(),
        invoiceAPI.getAll()
      ]);
      
      setPayments(paymentsRes.data);
      setInvoices(invoicesRes.data.filter(inv => inv.status === 'UNPAID'));
      setError('');
    } catch (error) {
      setError('Failed to fetch data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentChange = (e) => {
    const { name, value } = e.target;
    setNewPayment(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleInvoiceSelect = (invoiceId) => {
    const selectedInvoice = invoices.find(inv => inv.id == invoiceId);
    if (selectedInvoice) {
      const remainingAmount = selectedInvoice.total - selectedInvoice.paid_amount || 0;
      setNewPayment(prev => ({
        ...prev,
        invoice_id: invoiceId,
        amount: remainingAmount
      }));
    }
  };

  const handleAddPayment = async () => {
    try {
      const response = await paymentAPI.create(newPayment);
      setPayments([response.data.payment, ...payments]);
      setShowPaymentModal(false);
      setNewPayment({
        invoice_id: '',
        amount: 0,
        payment_date: new Date().toISOString().split('T')[0],
        payment_method: 'CASH',
        notes: ''
      });
      
      // Refresh data
      fetchData();
    } catch (error) {
      console.error('Failed to add payment:', error);
      alert(error.response?.data?.message || 'Failed to add payment');
    }
  };

  const handleDeleteClick = (payment) => {
    setSelectedPayment(payment);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    try {
      await paymentAPI.delete(selectedPayment.id);
      setPayments(payments.filter(p => p.id !== selectedPayment.id));
      setShowDeleteModal(false);
      setSelectedPayment(null);
    } catch (error) {
      console.error('Failed to delete payment:', error);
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
      <Row className="mb-4 align-items-center">
        <Col>
          <h2>Payment History</h2>
        </Col>
        <Col className="text-end">
          <Button 
            variant="primary" 
            onClick={() => setShowPaymentModal(true)}
          >
            <i className="bi bi-plus-lg me-1"></i>
            Add Payment
          </Button>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card>
        <Card.Body>
          <Table hover responsive>
            <thead>
              <tr>
                <th>Date</th>
                <th>Invoice #</th>
                <th>Client</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>{new Date(payment.payment_date).toLocaleDateString()}</td>
                  <td>
                    <Link to={`/invoices/${payment.invoice_id}`} className="text-decoration-none">
                      {payment.invoice_number}
                    </Link>
                  </td>
                  <td>{payment.client_name}</td>
                  <td>${parseFloat(payment.amount).toFixed(2)}</td>
                  <td>{payment.payment_method}</td>
                  <td>{payment.notes || '-'}</td>
                  <td>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleDeleteClick(payment)}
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

      {/* Add Payment Modal */}
      <Modal show={showPaymentModal} onHide={() => setShowPaymentModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Record Payment</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Invoice *</Form.Label>
                <Form.Select
                  name="invoice_id"
                  value={newPayment.invoice_id}
                  onChange={(e) => handleInvoiceSelect(e.target.value)}
                  required
                >
                  <option value="">Select an invoice</option>
                  {invoices.map(invoice => (
                    <option key={invoice.id} value={invoice.id}>
                      {invoice.invoice_number} - {invoice.client_name} - ${invoice.total}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Amount ($) *</Form.Label>
                <Form.Control
                  type="number"
                  name="amount"
                  step="0.01"
                  min="0"
                  value={newPayment.amount}
                  onChange={handlePaymentChange}
                  required
                />
              </Form.Group>
            </Col>
          </Row>
          
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Payment Date</Form.Label>
                <Form.Control
                  type="date"
                  name="payment_date"
                  value={newPayment.payment_date}
                  onChange={handlePaymentChange}
                  required
                />
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Payment Method</Form.Label>
                <Form.Select
                  name="payment_method"
                  value={newPayment.payment_method}
                  onChange={handlePaymentChange}
                >
                  <option value="CASH">Cash</option>
                  <option value="CARD">Credit/Debit Card</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="CHECK">Check</option>
                  <option value="OTHER">Other</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
          
          <Form.Group className="mb-3">
            <Form.Label>Notes</Form.Label>
            <Form.Control
              as="textarea"
              rows={2}
              name="notes"
              value={newPayment.notes}
              onChange={handlePaymentChange}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPaymentModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAddPayment}>
            Record Payment
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete this payment?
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

export default PaymentHistory;