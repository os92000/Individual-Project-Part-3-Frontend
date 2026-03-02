import React, { useState, useEffect } from 'react';
import { customersAPI, rentalsAPI } from '../services/api';
import EditCustomerModal from './EditCustomerModal';

function CustomerDetailsModal({ customerId, onClose, onDelete }) {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [returningRentalId, setReturningRentalId] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchCustomerDetails();
  }, [customerId]);

  const fetchCustomerDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await customersAPI.getCustomerDetails(customerId);
      setCustomer(response.data);
    } catch (err) {
      setError('Failed to load customer details');
      console.error('Error fetching customer details:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const handleReturnRental = async (rentalId, filmTitle) => {
    if (!window.confirm(`Mark "${filmTitle}" as returned?`)) {
      return;
    }

    try {
      setReturningRentalId(rentalId);
      setError(null);
      setSuccessMessage(null);

      await rentalsAPI.returnRental(rentalId);

      setSuccessMessage(`"${filmTitle}" marked as returned successfully!`);

      // Refresh customer details to show updated rental status
      await fetchCustomerDetails();

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to mark rental as returned');
      console.error('Error returning rental:', err);
    } finally {
      setReturningRentalId(null);
    }
  };

  const handleEditCustomer = async (customerId, customerData) => {
    try {
      setError(null);
      setSuccessMessage(null);

      await customersAPI.updateCustomer(customerId, customerData);

      setSuccessMessage('Customer updated successfully!');
      setShowEditModal(false);

      // Refresh customer details
      await fetchCustomerDetails();

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update customer');
      console.error('Error updating customer:', err);
      throw err; // Re-throw to keep modal open
    }
  };

  const handleDeleteCustomer = async () => {
    if (!customer) return;

    const confirmMessage = `Are you sure you want to delete customer "${customer.first_name} ${customer.last_name}"?\n\nThis action cannot be undone.`;

    if (!window.confirm(confirmMessage)) {
      return;
    }

    try {
      setDeleting(true);
      setError(null);

      await customersAPI.deleteCustomer(customer.customer_id);

      // Notify parent component of deletion
      if (onDelete) {
        onDelete(customer.customer_id);
      }

      // Close the modal
      onClose();
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to delete customer';
      setError(errorMsg);
      console.error('Error deleting customer:', err);
      setDeleting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Customer Details</h2>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button
              className="btn btn-primary"
              onClick={() => setShowEditModal(true)}
              disabled={deleting}
              style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
            >
              Edit Customer
            </button>
            <button
              className="btn btn-danger"
              onClick={handleDeleteCustomer}
              disabled={deleting}
              style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
            <button className="modal-close" onClick={onClose}>
              &times;
            </button>
          </div>
        </div>

        {loading && <div className="loading">Loading...</div>}

        {error && <div className="error">{error}</div>}

        {successMessage && <div className="success">{successMessage}</div>}

        {customer && !loading && (
          <div>
            <h3 style={{ color: '#2c3e50', marginBottom: '1rem' }}>
              {customer.first_name} {customer.last_name}
            </h3>

            {/* Customer Info */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <strong>Customer ID:</strong> {customer.customer_id}
                </div>
                <div>
                  <strong>Status:</strong>{' '}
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
                </div>
                <div>
                  <strong>Email:</strong> {customer.email || 'N/A'}
                </div>
                <div>
                  <strong>Store ID:</strong> {customer.store_id}
                </div>
                <div>
                  <strong>Member Since:</strong> {formatDate(customer.create_date)}
                </div>
              </div>
            </div>

            {/* Address Info */}
            {customer.address && (
              <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#ecf0f1', borderRadius: '4px' }}>
                <h4 style={{ marginBottom: '0.5rem' }}>Address</h4>
                <div>{customer.address.address}</div>
                {customer.address.district && <div>{customer.address.district}</div>}
                <div>{customer.address.city}</div>
                {customer.address.postal_code && <div>{customer.address.postal_code}</div>}
                <div><strong>Phone:</strong> {customer.address.phone}</div>
              </div>
            )}

            {/* Rental Statistics */}
            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ marginBottom: '0.5rem' }}>Rental Statistics</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ padding: '1rem', backgroundColor: '#e3f2fd', borderRadius: '4px', textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2196f3' }}>
                    {customer.total_rentals || 0}
                  </div>
                  <div style={{ color: '#7f8c8d', fontSize: '0.875rem' }}>Total Rentals</div>
                </div>
                <div style={{ padding: '1rem', backgroundColor: '#fff3cd', borderRadius: '4px', textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ff9800' }}>
                    {customer.active_rentals || 0}
                  </div>
                  <div style={{ color: '#7f8c8d', fontSize: '0.875rem' }}>Active Rentals</div>
                </div>
              </div>
            </div>

            {/* Active Rentals */}
            {customer.active_rentals_detail && customer.active_rentals_detail.length > 0 && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ marginBottom: '0.5rem', color: '#e74c3c' }}>
                  Active Rentals ({customer.active_rentals_detail.length})
                </h4>
                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Film</th>
                        <th>Rented</th>
                        <th>Days</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customer.active_rentals_detail.map((rental) => (
                        <tr key={rental.rental_id} style={{ backgroundColor: rental.is_overdue ? '#fff3cd' : 'inherit' }}>
                          <td>{rental.film_title}</td>
                          <td>{formatDate(rental.rental_date)}</td>
                          <td>
                            {rental.days_rented} / {rental.rental_duration}
                          </td>
                          <td>
                            {rental.is_overdue ? (
                              <span style={{
                                padding: '0.25rem 0.5rem',
                                borderRadius: '4px',
                                backgroundColor: '#e74c3c',
                                color: 'white',
                                fontSize: '0.875rem',
                                fontWeight: '600'
                              }}>
                                OVERDUE
                              </span>
                            ) : (
                              <span style={{ color: '#27ae60', fontWeight: '600' }}>
                                On Time
                              </span>
                            )}
                          </td>
                          <td>
                            <button
                              className="btn btn-success"
                              onClick={() => handleReturnRental(rental.rental_id, rental.film_title)}
                              disabled={returningRentalId === rental.rental_id}
                              style={{ fontSize: '0.875rem', padding: '0.25rem 0.5rem' }}
                            >
                              {returningRentalId === rental.rental_id ? 'Returning...' : 'Mark Returned'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Past Rentals (Rental History) */}
            {customer.past_rentals_detail && customer.past_rentals_detail.length > 0 && (
              <div>
                <h4 style={{ marginBottom: '0.5rem', color: '#7f8c8d' }}>
                  Rental History ({customer.past_rentals_detail.length} returned)
                </h4>
                <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Film</th>
                        <th>Rented</th>
                        <th>Returned</th>
                        <th>Days</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customer.past_rentals_detail.map((rental) => (
                        <tr key={rental.rental_id}>
                          <td>{rental.film_title}</td>
                          <td>{formatDate(rental.rental_date)}</td>
                          <td>
                            <span style={{ color: '#27ae60' }}>
                              {formatDate(rental.return_date)}
                            </span>
                          </td>
                          <td>{rental.days_rented}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* No rentals message */}
            {(!customer.rentals || customer.rentals.length === 0) && (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#7f8c8d' }}>
                No rental history for this customer.
              </div>
            )}
          </div>
        )}

        {/* Edit Customer Modal */}
        {showEditModal && customer && (
          <EditCustomerModal
            customer={customer}
            onClose={() => setShowEditModal(false)}
            onSubmit={handleEditCustomer}
          />
        )}
      </div>
    </div>
  );
}

export default CustomerDetailsModal;
