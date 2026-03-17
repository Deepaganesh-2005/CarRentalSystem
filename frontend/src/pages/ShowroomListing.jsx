import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { showroomAPI, cityAPI } from '../api';
import { FiMapPin, FiMap } from 'react-icons/fi';

export default function ShowroomListing() {
  const [showrooms, setShowrooms] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      showroomAPI.getAll(),
      cityAPI.getAll()
    ]).then(([sRes, cRes]) => {
      setShowrooms(sRes.data.data || []);
      setCities(cRes.data.data || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filteredShowrooms = selectedCity 
    ? showrooms.filter(s => String(s.city?.id) === selectedCity)
    : showrooms;

  if (loading) return <div className="page"><div className="loading"><div className="spinner"></div></div></div>;

  return (
    <div className="page fade-in">
      <div className="page-header">
        <h1>Our Showrooms</h1>
        <p>Find a MotoGlide showroom near you for convenient pickup</p>
      </div>

      <div className="filter-bar">
        <button className={`filter-chip ${selectedCity === '' ? 'active' : ''}`} onClick={() => setSelectedCity('')}>All Cities</button>
        {cities.map(c => (
          <button key={c.id} className={`filter-chip ${selectedCity === String(c.id) ? 'active' : ''}`}
            onClick={() => setSelectedCity(String(c.id))}>{c.name}</button>
        ))}
      </div>

      {filteredShowrooms.length === 0 ? (
        <div className="empty-state"><div className="icon">🏪</div><p>No showrooms found</p></div>
      ) : (
        <div className="city-grid stagger">
          {filteredShowrooms.map(showroom => (
            <div key={showroom.id} className="city-card" onClick={() => navigate(`/cars?showroomId=${showroom.id}`)} style={{ cursor: 'pointer' }}>
              <div className="city-icon" style={{ background: 'var(--primary)', color: 'var(--nav-bg)' }}><FiMap /></div>
              <h3>{showroom.name}</h3>
              <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                <FiMapPin size={12}/> {showroom.city?.name}
              </p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                {showroom.address}
              </p>
              <div style={{ marginTop: '1rem' }}>
                <span className="car-card-tag" style={{ background: 'var(--bg-section)', color: 'var(--text-body)' }}>View Cars</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
