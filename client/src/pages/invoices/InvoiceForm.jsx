import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { invoiceAPI, clientAPI } from '../../api/axios';
import { 
  Container, 
  Card, 
  Form, 
  Button, 
  Alert,
  Spinner,
  Row,
  Col,
  Table,
  Modal
} from 'react-bootstrap';

const InvoiceForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [clients, setClients] = useState([]);
  const [showItemModal, setShowItemModal] = useState(false);
  
  const [formData, setFormData] = useState({
    client_id: '',
    issue_date: new Date().toISOString().split('T')[0],
    due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'UNPAID',
    subtotal: 0,
    tax: 0,
    total: 0,
    notes: '',
    items: []
  });

  const [newItem, setNewItem] = useState({
    description: '',
    quantity: 1,
    price: 0,
    total: 0
  });

  useEffect(() => {
    fetchClients();
    if (isEditMode) {
      fetchInvoice();
    }
  }, [id]);

  const fetchClients = async () => {
    try {
      const response = await clientAPI.getAll();
      setClients(response.data);
    } catch (error) {
      console.error('Failed to fetch clients:', error);
    }
  };

  const fetchInvoice = async () => {
    setLoading(true);
    try {
      const response = await invoiceAPI.getById(id);
      const invoice = response.data;
      
      setFormData({
        ...invoice,
        issue_date: invoice.issue_date.split('T')[0],
        due_date: invoice.due_date.split('T')[0],
        items: invoice.items || []
      });
      
      setError('');
    } catch (error) {
      setError('Failed to fetch invoice details');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleItemChange = (e) => {
    const { name, value } = e.target;
    const item = {
      ...newItem,
      [name]: name === 'quantity' || name === 'price' ? parseFloat(value) || 0 : value
    };
    
    if (name === 'quantity' || name === 'price') {
      item.total = item.quantity * item.price;
    }
    
    setNewItem(item);
  };

  const addItem = () => {
    if (!newItem.description || newItem.price <= 0) {
      alert('Please enter description and price');
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { ...newItem }],
      subtotal: prev.subtotal + newItem.total,
      total: prev.subtotal + newItem.total + prev.tax
    }));
    
    setNewItem({
      description: '',
      quantity: 1,
      price: 0,
      total: 0
    });
    setShowItemModal(false);
  };

  const removeItem = (index) => {
    const itemToRemove = formData.items[index];
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
      subtotal: prev.subtotal - itemToRemove.total,
      total: prev.subtotal - itemToRemove.total + prev.tax
    }));
  };

  const handleTaxChange = (e) => {
    const tax = parseFloat(e.target.value) || 0;
    setFormData(prev => ({
      ...prev,
      tax,
      total: prev.subtotal + tax
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.client_id) {
      setError('Please select a client');
      return;
    }
    
    if (formData.items.length === 0) {
      setError('Please add at least one item');
      return;
    }
    
    setSaving(true);
    setError('');

    try {
      if (isEditMode) {
        await invoiceAPI.update(id, formData);
      } else {
        await invoiceAPI.create(formData);
      }
      navigate('/invoices');
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to save invoice');
      console.error(error);
    } finally {
      setSaving(false);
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
      <h2 className="mb-4">
        {isEditMode ? 'Edit Invoice' : 'Create New Invoice'}
      </h2>

      <Card className="mb-4">
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Client *</Form.Label>
                  <Form.Select
                    name="client_id"
                    value={formData.client_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select a client</option>
                    {clients.map(client => (
                      <option key={client.id} value={client.id}>
                        {client.name} - {client.email}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Issue Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="issue_date"
                    value={formData.issue_date}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
              
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Due Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="due_date"
                    value={formData.due_date}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="UNPAID">Unpaid</option>
                    <option value="PAID">Paid</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Tax ($)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.tax}
                    onChange={handleTaxChange}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Notes</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="notes"
                value={formData.notes}
                onChange={handleChange}
              />
            </Form.Group>
          </Form>
        </Card.Body>
      </Card>

      {/* Items Section */}
      <Card className="mb-4">
        <Card.Header className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Invoice Items</h5>
          <Button 
            variant="primary" 
            size="sm"
            onClick={() => setShowItemModal(true)}
          >
            <i className="bi bi-plus-lg me-1"></i>
            Add Item
          </Button>
        </Card.Header>
        <Card.Body>
          {formData.items.length === 0 ? (
            <Alert variant="info">
              No items added yet. Click "Add Item" to add items to this invoice.
            </Alert>
          ) : (
            <Table responsive>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Total</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {formData.items.map((item, index) => (
                  <tr key={index}>
                    <td>{item.description}</td>
                    <td>{item.quantity}</td>
                    <td>${parseFloat(item.price).toFixed(2)}</td>
                    <td>${parseFloat(item.total).toFixed(2)}</td>
                    <td>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => removeItem(index)}
                      >
                        <i className="bi bi-trash"></i>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="3" className="text-end"><strong>Subtotal:</strong></td>
                  <td><strong>${parseFloat(formData.subtotal).toFixed(2)}</strong></td>
                  <td></td>
                </tr>
                <tr>
                  <td colSpan="3" className="text-end"><strong>Tax:</strong></td>
                  <td><strong>${parseFloat(formData.tax).toFixed(2)}</strong></td>
                  <td></td>
                </tr>
                <tr>
                  <td colSpan="3" className="text-end"><strong>Total:</strong></td>
                  <td><strong>${parseFloat(formData.total).toFixed(2)}</strong></td>
                  <td></td>
                </tr>
              </tfoot>
            </Table>
          )}
        </Card.Body>
      </Card>

      <div className="d-flex gap-2">
        <Button 
          type="submit" 
          variant="primary" 
          disabled={saving}
          onClick={handleSubmit}
        >
          {saving ? 'Saving...' : 'Save Invoice'}
        </Button>
        
        <Button 
          variant="outline-secondary" 
          onClick={() => navigate('/invoices')}
        >
          Cancel
        </Button>
      </div>

      {/* Add Item Modal */}
      <Modal show={showItemModal} onHide={() => setShowItemModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add Invoice Item</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Description *</Form.Label>
              <Form.Control
                type="text"
                name="description"
                value={newItem.description}
                onChange={handleItemChange}
                required
              />
            </Form.Group>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Quantity</Form.Label>
                  <Form.Control
                    type="number"
                    name="quantity"
                    min="1"
                    step="1"
                    value={newItem.quantity}
                    onChange={handleItemChange}
                  />
                </Form.Group>
              </Col>
              
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Price ($) *</Form.Label>
                  <Form.Control
                    type="number"
                    name="price"
                    step="0.01"
                    min="0"
                    value={newItem.price}
                    onChange={handleItemChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>Total</Form.Label>
              <Form.Control
                type="number"
                value={newItem.total}
                disabled
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowItemModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={addItem}>
            Add Item
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default InvoiceForm;