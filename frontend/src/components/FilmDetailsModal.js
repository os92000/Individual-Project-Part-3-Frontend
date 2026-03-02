import React, { useState, useEffect } from 'react';
import { filmsAPI, customersAPI } from '../services/api';

function FilmDetailsModal({ filmId, onClose }) {
  const [film, setFilm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [renting, setRenting] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);
  const [showRentSection, setShowRentSection] = useState(false);

  useEffect(() => {
    fetchFilmDetails();
  }, [filmId]);

  const fetchFilmDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await filmsAPI.getFilmDetails(filmId);
      setFilm(response.data);
    } catch (err) {
      setError('Failed to load film details');
      console.error('Error fetching film details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerSearch = async (search) => {
    setCustomerSearch(search);

    if (search.trim().length < 2) {
      setCustomers([]);
      return;
    }

    try {
      const response = await customersAPI.getCustomers(search, 1, 10);
      setCustomers(response.data || []);
    } catch (err) {
      console.error('Error searching customers:', err);
      setCustomers([]);
    }
  };

  const handleRentFilm = async () => {
    if (!selectedCustomer) {
      setError('Please select a customer');
      return;
    }

    if (!film || film.available_copies === 0) {
      setError('This film is not available for rent');
      return;
    }

    try {
      setRenting(true);
      setError(null);
      setSuccessMessage(null);

      await filmsAPI.rentFilm(filmId, selectedCustomer.customer_id);

      setSuccessMessage(`Film rented successfully to ${selectedCustomer.first_name} ${selectedCustomer.last_name}!`);

      // Clear selection
      setSelectedCustomer(null);
      setCustomerSearch('');
      setCustomers([]);
      setShowRentSection(false);

      // Refresh film details to update availability
      await fetchFilmDetails();

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to rent film';
      setError(errorMsg);
      console.error('Error renting film:', err);
    } finally {
      setRenting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Film Details</h2>
          <button className="modal-close" onClick={onClose}>
            &times;
          </button>
        </div>

        {loading && <div className="loading">Loading...</div>}

        {error && <div className="error">{error}</div>}

        {successMessage && <div className="success">{successMessage}</div>}

        {film && !loading && (
          <div>
            <h3 style={{ color: '#2c3e50', marginBottom: '1rem' }}>{film.title}</h3>

            <div style={{ marginBottom: '1rem' }}>
              <strong>Description:</strong>
              <p>{film.description || 'No description available'}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <strong>Release Year:</strong> {film.release_year || 'N/A'}
              </div>
              <div>
                <strong>Rating:</strong> {film.rating || 'NR'}
              </div>
              <div>
                <strong>Length:</strong> {film.length ? `${film.length} mins` : 'N/A'}
              </div>
              <div>
                <strong>Language:</strong> {film.language || 'N/A'}
              </div>
              <div>
                <strong>Rental Rate:</strong> ${film.rental_rate}/day
              </div>
              <div>
                <strong>Rental Duration:</strong> {film.rental_duration} days
              </div>
              <div>
                <strong>Replacement Cost:</strong> ${film.replacement_cost}
              </div>
              <div>
                <strong>Total Rentals:</strong> {film.rental_count || 0}
              </div>
            </div>

            {film.categories && film.categories.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <strong>Categories:</strong>{' '}
                {film.categories.map(cat => cat.name).join(', ')}
              </div>
            )}

            {film.actors && film.actors.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <strong>Starring:</strong>
                <div style={{ marginTop: '0.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {film.actors.map(actor => (
                    <span
                      key={actor.actor_id}
                      style={{
                        padding: '0.25rem 0.75rem',
                        backgroundColor: '#ecf0f1',
                        borderRadius: '4px',
                        fontSize: '0.875rem'
                      }}
                    >
                      {actor.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#ecf0f1', borderRadius: '4px' }}>
              <div><strong>Availability:</strong></div>
              <div style={{ marginTop: '0.5rem' }}>
                {film.available_copies > 0 ? (
                  <span style={{ color: '#27ae60', fontWeight: '600' }}>
                    {film.available_copies} of {film.total_copies} copies available
                  </span>
                ) : (
                  <span style={{ color: '#e74c3c', fontWeight: '600' }}>
                    Currently unavailable (0 of {film.total_copies} copies available)
                  </span>
                )}
              </div>

              {/* Rent Film Section */}
              {film.available_copies > 0 && (
                <div style={{ marginTop: '1rem' }}>
                  {!showRentSection ? (
                    <button
                      className="btn btn-success"
                      onClick={() => setShowRentSection(true)}
                      style={{ width: '100%' }}
                    >
                      Rent This Film
                    </button>
                  ) : (
                    <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: 'white', borderRadius: '4px' }}>
                      <h4 style={{ marginBottom: '0.5rem' }}>Rent to Customer</h4>

                      {/* Customer Search */}
                      <div className="form-group">
                        <label className="form-label">Search Customer (ID or Name)</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Enter customer ID or name..."
                          value={customerSearch}
                          onChange={(e) => handleCustomerSearch(e.target.value)}
                          disabled={renting}
                        />
                      </div>

                      {/* Customer Results */}
                      {customers.length > 0 && !selectedCustomer && (
                        <div style={{ maxHeight: '150px', overflowY: 'auto', border: '1px solid #ddd', borderRadius: '4px', marginTop: '0.5rem' }}>
                          {customers.map((customer) => (
                            <div
                              key={customer.customer_id}
                              onClick={() => {
                                setSelectedCustomer(customer);
                                setCustomers([]);
                                setCustomerSearch(`${customer.first_name} ${customer.last_name} (ID: ${customer.customer_id})`);
                              }}
                              style={{
                                padding: '0.75rem',
                                cursor: 'pointer',
                                borderBottom: '1px solid #ecf0f1',
                                transition: 'background-color 0.2s'
                              }}
                              onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                              onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
                            >
                              <strong>{customer.first_name} {customer.last_name}</strong> (ID: {customer.customer_id})
                              <div style={{ fontSize: '0.875rem', color: '#7f8c8d' }}>
                                {customer.email || 'No email'}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Selected Customer */}
                      {selectedCustomer && (
                        <div style={{ marginTop: '0.5rem', padding: '0.75rem', backgroundColor: '#d5f4e6', borderRadius: '4px' }}>
                          <strong>Selected:</strong> {selectedCustomer.first_name} {selectedCustomer.last_name} (ID: {selectedCustomer.customer_id})
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
                        <button
                          className="btn btn-success"
                          onClick={handleRentFilm}
                          disabled={!selectedCustomer || renting}
                          style={{ flex: 1 }}
                        >
                          {renting ? 'Processing...' : 'Confirm Rental'}
                        </button>
                        <button
                          className="btn"
                          onClick={() => {
                            setShowRentSection(false);
                            setSelectedCustomer(null);
                            setCustomerSearch('');
                            setCustomers([]);
                          }}
                          disabled={renting}
                          style={{ flex: 1, backgroundColor: '#95a5a6', color: 'white' }}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {film.special_features && (
              <div style={{ marginTop: '1rem' }}>
                <strong>Special Features:</strong> {film.special_features}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default FilmDetailsModal;
