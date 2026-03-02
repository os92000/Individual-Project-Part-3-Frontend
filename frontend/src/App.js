import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, NavLink } from 'react-router-dom';
import Landing from './pages/Landing';
import Films from './pages/Films';
import Customers from './pages/Customers';

function App() {
  return (
    <Router>
      <div className="App">
        {/* Navigation Bar */}
        <nav className="navbar">
          <div className="navbar-content">
            <h1>Sakila Rental Store</h1>
            <div>
              <NavLink to="/">Home</NavLink>
              <NavLink to="/films">Films</NavLink>
              <NavLink to="/customers">Customers</NavLink>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/films" element={<Films />} />
          <Route path="/customers" element={<Customers />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
