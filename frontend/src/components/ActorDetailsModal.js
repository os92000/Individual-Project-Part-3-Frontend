import React, { useState, useEffect } from 'react';
import { actorsAPI } from '../services/api';

function ActorDetailsModal({ actorId, onClose }) {
  const [actor, setActor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchActorDetails();
  }, [actorId]);

  const fetchActorDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await actorsAPI.getActorDetails(actorId);
      setActor(response.data);
    } catch (err) {
      setError('Failed to load actor details');
      console.error('Error fetching actor details:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Actor Details</h2>
          <button className="modal-close" onClick={onClose}>
            &times;
          </button>
        </div>

        {loading && <div className="loading">Loading...</div>}

        {error && <div className="error">{error}</div>}

        {actor && !loading && (
          <div>
            <h3 style={{ color: '#2c3e50', marginBottom: '1rem' }}>{actor.full_name}</h3>

            <div style={{ marginBottom: '1.5rem' }}>
              <strong>Total Films:</strong> {actor.total_films || 0}
            </div>

            <h4 style={{ marginBottom: '1rem' }}>Top 5 Rented Films</h4>

            {actor.top_rented_films && actor.top_rented_films.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {actor.top_rented_films.map((film, index) => (
                  <div
                    key={film.film_id}
                    style={{
                      padding: '1rem',
                      backgroundColor: '#ecf0f1',
                      borderRadius: '4px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: '600', color: '#2c3e50' }}>
                        {index + 1}. {film.title}
                      </div>
                      <div style={{ fontSize: '0.875rem', color: '#7f8c8d', marginTop: '0.25rem' }}>
                        {film.release_year && `Released: ${film.release_year}`}
                        {film.rating && ` | Rating: ${film.rating}`}
                      </div>
                    </div>
                    <div
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#3498db',
                        color: 'white',
                        borderRadius: '4px',
                        fontWeight: '600'
                      }}
                    >
                      {film.rental_count} rentals
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>No rental data available for this actor's films.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ActorDetailsModal;
