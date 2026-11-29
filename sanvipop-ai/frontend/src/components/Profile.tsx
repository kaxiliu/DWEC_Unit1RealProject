import React, { useEffect, useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

type User = {
  id: number;
  name: string;
  email: string;
  photo?: string;
};

type UpdatePayload = {
  name?: string;
  email?: string;
};

const Profile: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [photo, setPhoto] = useState(''); // base64 data URL for new photo
  const navigate = useNavigate();

  const fetchProfile = async () => {
    try {
      const res = await api.get('/users/me');
      setUser(res.data.user);
      setName(res.data.user.name);
      setEmail(res.data.user.email);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load profile');
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const saveProfile = async () => {
    try {
      const payload: UpdatePayload = { name, email };
      await api.put('/users/me', payload);
      if (photo) {
        await api.put('/users/me/photo', { photo });
      }
      setEditMode(false);
      fetchProfile();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Update failed');
    }
  };

  if (error) return <p className="error">{error}</p>;
  if (!user) return <p>Loading...</p>;

  return (
    <div className="profile-page">
      <h2>My Profile</h2>
      {user.photo && <img src={user.photo} alt="Profile" style={{ maxWidth: '150px' }} />}
      {editMode ? (
        <>
          <label>
            Name:
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <br />
          <label>
            Email:
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <br />
          <label>
            Photo (base64 data URL):
            <input type="file" accept="image/*" onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) { setPhoto(''); return; }
            const reader = new FileReader();
            reader.onloadend = () => { setPhoto(reader.result as string); };
            reader.readAsDataURL(file);
          }} />
          </label>
          <br />
          <button onClick={saveProfile}>Save</button>
          <button onClick={() => setEditMode(false)}>Cancel</button>
        </>
      ) : (
        <>
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <button onClick={() => setEditMode(true)}>Edit Profile</button>
        </>
      )}
      <br />
      <button onClick={() => navigate('/')}>Back to Home</button>
    </div>
  );
};

export default Profile;
