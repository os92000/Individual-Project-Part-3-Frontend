import React, { useState, useEffect } from 'react';
import { filmsAPI, actorsAPI } from '../services/api';
import FilmDetailsModal from '../components/FilmDetailsModal';
import ActorDetailsModal from '../components/ActorDetailsModal';

function Landing() {
  const [topFilms, setTopFilms] = useState([]);
  const [topActors, setTopActors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedFilm, setSelectedFilm] = useState(null);
  const [selectedActor, setSelectedActor] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch top films and actors in parallel
      const [filmsResponse, actorsResponse] = await Promise.all([
        filmsAPI.getTopRented(),
        actorsAPI.getTopActors()
      ]);

      setTopFilms(filmsResponse.data || []);
      setTopActors(actorsResponse.data || []);
    } catch (err) {
      setError('Failed to load data. Please try again.');
      console.error('Error fetching landing data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilmClick = (film) => {
    setSelectedFilm(film);
  };

  const handleActorClick = (actor) => {
    setSelectedActor(actor);
  };

  if (loading) {
    return <div className="container loading">Loading...</div>;
  }

  if (error) {
    return (
      <div className="container">
        <div className="error">{error}</div>
      </div>
    );
  }

  return (
    <div className="container">
      <h2 style={{ marginBottom: '2rem', color: '#2c3e50' }}>Welcome to Sakila Rental Store</h2>

      {/* Top 5 Rented Films */}
      <div className="card">
        <h3 className="card-title">Top 5 Rented Films of All Time</h3>
        {topFilms.length === 0 ? (
          <p>No data available</p>
        ) : (
          <div className="grid">
            {topFilms.map((film, index) => (
              <div
                key={film.film_id}
                className="card film-item"
                onClick={() => handleFilmClick(film)}
              >
                <div style={{
                  fontSize: '2rem',
                  fontWeight: 'bold',
                  color: '#3498db',
                  marginBottom: '0.5rem'
                }}>
                  #{index + 1}
                </div>
                <h4 className="film-title">{film.title}</h4>
                <div className="film-info">
                  <span>{film.category || 'N/A'}</span>
                  <span>{film.rental_count} rentals</span>
                </div>
                {film.rating && (
                  <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#7f8c8d' }}>
                    Rating: {film.rating}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Top 5 Actors */}
      <div className="card">
        <h3 className="card-title">Top 5 Actors in Our Store</h3>
        {topActors.length === 0 ? (
          <p>No data available</p>
        ) : (
          <div className="grid">
            {topActors.map((actor, index) => (
              <div
                key={actor.actor_id}
                className="card film-item"
                onClick={() => handleActorClick(actor)}
              >
                <div style={{
                  fontSize: '2rem',
                  fontWeight: 'bold',
                  color: '#27ae60',
                  marginBottom: '0.5rem'
                }}>
                  #{index + 1}
                </div>
                <h4 className="film-title">{actor.full_name}</h4>
                <div style={{ fontSize: '0.875rem', color: '#7f8c8d' }}>
                  {actor.film_count} films
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Film Details Modal */}
      {selectedFilm && (
        <FilmDetailsModal
          filmId={selectedFilm.film_id}
          onClose={() => setSelectedFilm(null)}
        />
      )}

      {/* Actor Details Modal */}
      {selectedActor && (
        <ActorDetailsModal
          actorId={selectedActor.actor_id}
          onClose={() => setSelectedActor(null)}
        />
      )}
    </div>
  );
}

export default Landing;
