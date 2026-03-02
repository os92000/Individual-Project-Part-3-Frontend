import React, { useState, useEffect } from 'react';
import { filmsAPI } from '../services/api';
import FilmDetailsModal from '../components/FilmDetailsModal';

function Films() {
  const [films, setFilms] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedFilm, setSelectedFilm] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    per_page: 20,
    total: 0,
    pages: 0
  });

  useEffect(() => {
    fetchCategories();
    searchFilms();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await filmsAPI.getCategories();
      setCategories(response.data || []);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const searchFilms = async (page = 1) => {
    try {
      setLoading(true);
      setError(null);

      const response = await filmsAPI.searchFilms(
        searchQuery,
        selectedCategory,
        page,
        pagination.per_page
      );

      setFilms(response.data || []);
      setPagination(response.pagination || pagination);
    } catch (err) {
      setError('Failed to search films. Please try again.');
      console.error('Error searching films:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    searchFilms(1);
  };

  const handlePageChange = (newPage) => {
    searchFilms(newPage);
  };

  const handleFilmClick = (film) => {
    setSelectedFilm(film);
  };

  return (
    <div className="container">
      <h2 style={{ marginBottom: '2rem', color: '#2c3e50' }}>Films</h2>

      {/* Search Form */}
      <div className="card">
        <form onSubmit={handleSearch}>
          <div className="search-bar">
            <input
              type="text"
              className="form-input"
              placeholder="Search by film title or actor name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <select
              className="form-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{ minWidth: '150px' }}
            >
              <option value="">All Genres</option>
              {categories.map((cat) => (
                <option key={cat.category_id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
            <button type="submit" className="btn btn-primary">
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Error Message */}
      {error && <div className="error">{error}</div>}

      {/* Loading State */}
      {loading && <div className="loading">Searching...</div>}

      {/* Search Results */}
      {!loading && (
        <>
          <div className="card">
            <h3 className="card-title">
              Search Results ({pagination.total} films found)
            </h3>

            {films.length === 0 ? (
              <p>No films found. Try different search criteria.</p>
            ) : (
              <>
                <div className="grid">
                  {films.map((film) => (
                    <div
                      key={film.film_id}
                      className="card film-item"
                      onClick={() => handleFilmClick(film)}
                    >
                      <h4 className="film-title">{film.title}</h4>
                      <div className="film-info">
                        <span>{film.category || 'N/A'}</span>
                        <span>{film.rating || 'NR'}</span>
                      </div>
                      {film.release_year && (
                        <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#7f8c8d' }}>
                          {film.release_year}
                        </div>
                      )}
                      {film.rental_rate && (
                        <div style={{ marginTop: '0.5rem', fontWeight: '600', color: '#27ae60' }}>
                          ${film.rental_rate}/day
                        </div>
                      )}
                    </div>
                  ))}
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
        </>
      )}

      {/* Film Details Modal */}
      {selectedFilm && (
        <FilmDetailsModal
          filmId={selectedFilm.film_id}
          onClose={() => setSelectedFilm(null)}
        />
      )}
    </div>
  );
}

export default Films;
