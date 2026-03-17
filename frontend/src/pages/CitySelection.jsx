import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { cityAPI } from '../api';
import { FiMapPin } from 'react-icons/fi';

const cityEmojis = ['🏙️', '🌆', '🌇', '🏛️', '🌴'];

export default function CitySelection() {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    cityAPI.getAll().then(r => { setCities(r.data.data || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="page"><div className="loading"><div className="spinner"></div></div></div>;

  return (
    <div className="page fade-in">
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}><FiMapPin style={{ color: 'var(--primary-dark)' }} /> Select Your City</h1>
          <p style={{ color: 'var(--text-muted)' }}>Choose a city to explore available cars</p>
        </div>
        <div className="city-grid stagger">
          {cities.map((c, i) => (
            <div key={c.id} className="city-card" onClick={() => navigate(`/cars?cityId=${c.id}`)}>
              <div className="city-icon">{cityEmojis[i % cityEmojis.length]}</div>
              <h3>{c.name}</h3>
              <p>{c.state}, {c.country}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
