import React, { useEffect, useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

type Category = { id: number; name: string };

type NewProduct = {
  title: string;
  description: string;
  price: number;
  category: number; // category id
  mainPhoto: string; // base64 data URL
};

const AddProduct: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [product, setProduct] = useState<NewProduct>({
    title: '',
    description: '',
    price: 0,
    category: 0,
    mainPhoto: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.categories))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load categories'));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProduct((prev) => ({
      ...prev,
      [name]: name === 'price' || name === 'category' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/products', product);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to add product');
    }
  };

  return (
    <div className="add-product-page">
      <h2>Add New Product</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit} className="add-product-form">
        <label>
          Title:
          <input name="title" value={product.title} onChange={handleChange} required />
        </label>
        <br />
        <label>
          Description:
          <textarea name="description" value={product.description} onChange={handleChange} required />
        </label>
        <br />
        <label>
          Price:
          <input type="number" name="price" value={product.price} onChange={handleChange} required />
        </label>
        <br />
        <label>
          Category:
          <select name="category" value={product.category} onChange={handleChange} required>
            <option value="0" disabled>Select category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <br />
        <label>
          Main Photo (base64 data URL):
          <input name="mainPhoto" value={product.mainPhoto} onChange={handleChange} required />
        </label>
        <br />
        <button type="submit">Add Product</button>
      </form>
    </div>
  );
};

export default AddProduct;
