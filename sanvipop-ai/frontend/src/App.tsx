import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import ProductList from './components/ProductList';
import ProductDetail from './components/ProductDetail';
import Profile from './components/Profile';
import AddProduct from './components/AddProduct';
import Ratings from './components/Ratings';

const App: React.FC = () => {
  const isAuthenticated = !!localStorage.getItem('accessToken');

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <nav className="main-nav">
        <a href="/">Home</a> | <a href="/add-product">Add Product</a> | <a href="/profile">Profile</a> | <a href="/ratings">My Ratings</a>
      </nav>
      <Routes>
        <Route path="/profile" element={<Profile />} />
        <Route path="/add-product" element={<AddProduct />} />
        <Route path="/ratings" element={<Ratings />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/"
          element={isAuthenticated ? <ProductList /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/products/:id"
          element={isAuthenticated ? <ProductDetail /> : <Navigate to="/login" replace />}
        />
      </Routes>
    </Router>
  );
};

export default App;
