import axios from 'axios';

// Base API URL (uses proxy configured in package.json)
const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Add request interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// Films API
export const filmsAPI = {
  // Get top 5 rented films
  getTopRented: async () => {
    const response = await api.get('/films/top-rented');
    return response.data;
  },

  // Get film details by ID
  getFilmDetails: async (filmId) => {
    const response = await api.get(`/films/${filmId}`);
    return response.data;
  },

  // Search films
  searchFilms: async (query, genre = '', page = 1, perPage = 20) => {
    const params = { page, per_page: perPage };
    if (query) params.q = query;
    if (genre) params.genre = genre;

    const response = await api.get('/films/search', { params });
    return response.data;
  },

  // Get all categories
  getCategories: async () => {
    const response = await api.get('/films/categories');
    return response.data;
  },

  // Rent a film to a customer
  rentFilm: async (filmId, customerId, staffId = 1) => {
    const response = await api.post(`/films/${filmId}/rent`, {
      customer_id: customerId,
      staff_id: staffId
    });
    return response.data;
  },
};

// Actors API
export const actorsAPI = {
  // Get top 5 actors
  getTopActors: async () => {
    const response = await api.get('/actors/top');
    return response.data;
  },

  // Get actor details with top films
  getActorDetails: async (actorId) => {
    const response = await api.get(`/actors/${actorId}`);
    return response.data;
  },
};

// Customers API
export const customersAPI = {
  // Get all customers with pagination and filters
  getCustomers: async (search = '', page = 1, perPage = 20) => {
    const params = { page, per_page: perPage };
    if (search) params.search = search;

    const response = await api.get('/customers', { params });
    return response.data;
  },

  // Get customer details
  getCustomerDetails: async (customerId) => {
    const response = await api.get(`/customers/${customerId}`);
    return response.data;
  },

  // Add new customer
  addCustomer: async (customerData) => {
    const response = await api.post('/customers', customerData);
    return response.data;
  },

  // Update customer
  updateCustomer: async (customerId, customerData) => {
    const response = await api.put(`/customers/${customerId}`, customerData);
    return response.data;
  },

  // Delete customer
  deleteCustomer: async (customerId) => {
    const response = await api.delete(`/customers/${customerId}`);
    return response.data;
  },
};

// Rentals API
export const rentalsAPI = {
  // Mark rental as returned
  returnRental: async (rentalId) => {
    const response = await api.put(`/rentals/${rentalId}/return`);
    return response.data;
  },

  // Get rental details
  getRentalDetails: async (rentalId) => {
    const response = await api.get(`/rentals/${rentalId}`);
    return response.data;
  },
};

export default api;
