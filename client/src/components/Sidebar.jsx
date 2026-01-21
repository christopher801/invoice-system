import React from 'react';
import { Nav } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: 'bi-speedometer2', label: 'Dashboard' },
    { path: '/clients', icon: 'bi-people', label: 'Clients' },
    { path: '/invoices', icon: 'bi-receipt', label: 'Invoices' },
    { path: '/payments', icon: 'bi-cash-coin', label: 'Payments' },
  ];

  return (
    <div className="sidebar bg-light border-end" style={{ width: '250px', minHeight: 'calc(100vh - 76px)' }}>
      <Nav className="flex-column p-3">
        {navItems.map((item) => (
          <Nav.Item key={item.path}>
            <Nav.Link 
              as={Link} 
              to={item.path}
              className={`d-flex align-items-center py-2 px-3 mb-1 rounded ${
                location.pathname === item.path ? 'bg-primary text-white' : 'text-dark'
              }`}
            >
              <i className={`${item.icon} me-3`} style={{ width: '24px' }}></i>
              {item.label}
            </Nav.Link>
          </Nav.Item>
        ))}
      </Nav>
    </div>
  );
};

export default Sidebar;