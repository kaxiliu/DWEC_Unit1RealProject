import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';

type Category = { id: number; name: string };

type User = { id: number; name: string; email: string; photo?: string };

type Product = {
  id: number;
  title: string;
  description: string;
  price: number;
  status: number; // 1 selling, 3 sold
  category: Category;
  owner: User;
  mainPhoto?: string;
  bookmarked?: boolean;
};

type Rating = {
  rating: number;
  comment: string;
};

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState('');
  const [ratingValue, setRatingValue] = useState(5);
  const [ratingComment, setRatingComment] = useState('');

  const fetchProduct = async () => {
    if (!id) return;
    try {
      const res = await api.get(`/products/${id}`);
      setProduct(res.data.product);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load product');
    }
  };

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const toggleBookmark = async () => {
    if (!product) return;
    try {
      if (product.bookmarked) {
        await api.delete(`/products/${product.id}/bookmarks`);
      } else {
        await api.post(`/products/${product.id}/bookmarks`);
      }
      fetchProduct();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Bookmark action failed');
    }
  };

  const buyProduct = async () => {
    if (!product) return;
    try {
      await api.put(`/products/${product.id}/buy`);
      fetchProduct();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Buy action failed');
    }
  };

  const deleteProduct = async () => {
    if (!product) return;
    try {
      await api.delete(`/products/${product.id}`);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Delete failed');
    }
  };

  const submitRating = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    try {
      await api.post('/ratings', {
        rating: ratingValue,
        comment: ratingComment,
        product: product.id,
      });
      setRatingValue(5);
      setRatingComment('');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Rating failed');
    }
  };

  if (error) return <p className="error">{error}</p>;
  if (!product) return <p>Loading...</p>;

  const isOwner = product.owner.id === Number(localStorage.getItem('userId'));

  return (
    <div className="product-detail">
      <h2>{product.title}</h2>
      {product.mainPhoto && <img src={product.mainPhoto} alt={product.title} />}
      <p>{product.description}</p>
      <p>Price: {product.price} €</p>
      <p>Category: {product.category.name}</p>
      <p>Seller: {product.owner.name}</p>
      <button onClick={toggleBookmark}>
        {product.bookmarked ? 'Remove Bookmark' : 'Add Bookmark'}
      </button>
      {product.status !== 3 && (
        <button onClick={buyProduct}>Buy</button>
      )}
      {isOwner && (
        <button onClick={deleteProduct}>Delete</button>
      )}
      <hr />
      <h3>Leave a rating</h3>
      <form onSubmit={submitRating} className="rating-form">
        <label>
          Rating:
          <select
            value={ratingValue}
            onChange={(e) => setRatingValue(Number(e.target.value))}
          >
            {[5, 4, 3, 2, 1].map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <br />
        <textarea
          placeholder="Comment"
          value={ratingComment}
          onChange={(e) => setRatingComment(e.target.value)}
        />
        <br />
        <button type="submit">Submit Rating</button>
      </form>
    </div>
  );
};

export default ProductDetail;
