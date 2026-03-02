import React, { useState, useEffect } from 'react';
import { customersAPI } from '../services/api';
import CustomerDetailsModal from '../components/CustomerDetailsModal';
import AddCustomerModal from '../components/AddCustomerModal';

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    per_page: 20,
    total: 0,
    pages: 0
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async (page = 1, search = searchQuery) => {
    try {
      setLoading(true);
      setError(null);

      const response = await customersAPI.getCustomers(search, page, pagination.per_page);

      setCustomers(response.data || []);
      setPagination(response.pagination || pagination);
    } catch (err) {
      setError('Failed to load customers. Please try again.');
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCustomers(1, searchQuery);
  };

  const handlePageChange = (newPage) => {
    fetchCustomers(newPage, searchQuery);
  };

  const handleCustomerClick = (customer) => {
    setSelectedCustomer(customer);
  };

  const handleAddCustomer = async (customerData) => {
    try {
      setError(null);
      setSuccess(null);

      await customersAPI.addCustomer(customerData);

      setSuccess('Customer added successfully!');
      setShowAddModal(false);
      fetchCustomers(1, '');
      setSearchQuery('');

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Failed to add customer';
      setError(errorMessage);
      throw err;
    }
  };

  const handleDeleteCustomer = async (customerId) => {
    setSuccess(`Customer deleted successfully!`);

    // Refresh customer list
    await fetchCustomers(pagination.page, searchQuery);

    // Clear success message after 3 seconds
    setTimeout(() => setSuccess(null), 3000);
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ color: '#2c3e50' }}>Customers</h2>
        <button
          className="btn btn-success"
          onClick={() => setShowAddModal(true)}
        >
          + Add New Customer
        </button>
      </div>

      {/* Success Message */}
      {success && <div className="success">{success}</div>}

      {/* Error Message */}
      {error && <div className="error">{error}</div>}

      {/* Search Bar */}
      <div className="card">
        <form onSubmit={handleSearch}>
          <div className="search-bar">
            <input
              type="text"
              className="form-input"
              placeholder="Search by customer ID, first name, or last name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Search
            </button>
            {searchQuery && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setSearchQuery('');
                  fetchCustomers(1, '');
                }}
                style={{ backgroundColor: '#95a5a6', color: 'white' }}
              >
                Clear
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Loading State */}
      {loading && <div className="loading">Loading customers...</div>}

      {/* Customers Table */}
      {!loading && (
        <div className="card">
          <h3 className="card-title">
            Customer List ({pagination.total} total)
          </h3>

          {customers.length === 0 ? (
            <p>No customers found{searchQuery ? ' matching your search' : ''}.</p>
          ) : (
            <>
              <div style={{ overflowX: 'auto' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>City</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((customer) => (
                      <tr key={customer.customer_id}>
                        <td>{customer.customer_id}</td>
                        <td>
                          {customer.first_name} {customer.last_name}
                        </td>
                        <td>{customer.email || 'N/A'}</td>
                        <td>{customer.address?.phone || 'N/A'}</td>
                        <td>{customer.address?.city || 'N/A'}</td>
                        <td>
                          <span
                            style={{
                              padding: '0.25rem 0.5rem',
                              borderRadius: '4px',
                              backgroundColor: customer.active ? '#d5f4e6' : '#fadbd8',
                              color: customer.active ? '#27ae60' : '#c0392b',
                              fontSize: '0.875rem'
                            }}
                          >
                            {customer.active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn btn-primary"
                            onClick={() => handleCustomerClick(customer)}
                            style={{ fontSize: '0.875rem', padding: '0.25rem 0.75rem' }}
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="pagination">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={!pagination.has_prev}
                  >
                    Previous
                  </button>

                  <span className="page-info">
                    Page {pagination.page} of {pagination.pages}
                  </span>

                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={!pagination.has_next}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <CustomerDetailsModal
          customerId={selectedCustomer.customer_id}
          onClose={() => setSelectedCustomer(null)}
          onDelete={handleDeleteCustomer}
        />
      )}

      {/* Add Customer Modal */}
      {showAddModal && (
        <AddCustomerModal
          onClose={() => setShowAddModal(false)}
          onSubmit={handleAddCustomer}
        />
      )}
    </div>
  );
}

export default Customers;
