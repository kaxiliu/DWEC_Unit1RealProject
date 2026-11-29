import React, { useEffect, useState } from 'react';
import api from '../api';

type Rating = {
  rating: number;
  comment: string;
  product: number;
};

const Ratings: React.FC = () => {
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [error, setError] = useState<string>('');

  // Load current user's ratings
  useEffect(() => {
    api
      .get('/ratings/user/me')
      .then((res) => {
        const data = res?.data?.ratings;
        setRatings(Array.isArray(data) ? data : []);
      })
      .catch((err) =>
        setError(err?.response?.data?.error || 'Failed to load ratings')
      );
  }, []);

  if (error) return <p className="error">{error}</p>;

  return (
    <div className="ratings-page">
      <h2>My Ratings</h2>
      {ratings.length === 0 ? (
        <p>No ratings yet.</p>
      ) : (
        <pre>{JSON.stringify(ratings, null, 2)}</pre>
      )}
    </div>
  );
};

export default Ratings;
