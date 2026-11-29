import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

type Category = { id: number; name: string };

type User = { id: number; name: string; photo?: string };

type Product = {
  id: number;
  title: string;
  description: string;
  price: number;
  status: number;
  datePublished: string;
  numVisits: number;
  category: Category;
  owner: User;
  mainPhoto?: string;
  bookmarked?: boolean;
};

const ProductList: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/products')
      .then((res) => setProducts(res.data.products))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load products'));
  }, []);

  return (
    <div className="product-list">
      <h2>Products</h2>
      {error && <p className="error">{error}</p>}
      <ul>
        {products.map((p) => (
          <li key={p.id} className="product-item">
            <Link to={`/products/${p.id}`}>\
              <h3>{p.title}</h3>
              <p>{p.price} €</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ProductList;
