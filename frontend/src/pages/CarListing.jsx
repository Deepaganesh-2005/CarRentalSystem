import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { carAPI, categoryAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import { FiCalendar, FiTag, FiMapPin } from 'react-icons/fi';

export default function CarListing() {
  const [cars, setCars] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCat, setSelectedCat] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const params = {};
    if (searchParams.get('cityId')) params.cityId = searchParams.get('cityId');
    if (selectedCat) params.categoryId = selectedCat;
    Promise.all([
      carAPI.getAll(params),
      categoryAPI.getAll(),
    ]).then(([carRes, catRes]) => {
      setCars(carRes.data.data || []);
      setCategories(catRes.data.data || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [searchParams, selectedCat]);

  if (loading) return <div className="page"><div className="loading"><div className="spinner"></div></div></div>;

  return (
    <div className="page fade-in">
      <div className="page-header">
        <h1>All Cars</h1>
        <p>{cars.length} cars available</p>
      </div>
      <div className="filter-bar">
        <button className={`filter-chip ${selectedCat === '' ? 'active' : ''}`} onClick={() => setSelectedCat('')}>All</button>
        {categories.map(c => (
          <button key={c.id} className={`filter-chip ${selectedCat === String(c.id) ? 'active' : ''}`}
            onClick={() => setSelectedCat(String(c.id))}>{c.name}</button>
        ))}
      </div>
      {cars.length === 0 ? (
        <div className="empty-state"><div className="icon">🚗</div><p>No cars found</p></div>
      ) : (
        <div className="car-grid stagger">
          {cars.map(car => (
            <div key={car.id} className="car-card" onClick={() => navigate(`/cars/${car.id}`)}>
              <div className="car-card-img">
              {car.images && car.images.length > 0 ? (
                  <img
                    src={car.images[0].imageUrl?.startsWith('http') ? car.images[0].imageUrl : `http://localhost:8080${car.images[0].imageUrl}`}
                    alt={car.model}
                    onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }}
                  />
                ) : <span>🚗</span>}
                <span className={`car-card-status status-${car.status?.toLowerCase()}`}>{car.status}</span>
              </div>
              <div className="car-card-body">
                <div className="car-card-brand">{car.brand}</div>
                <div className="car-card-title">{car.model}</div>
                <div className="car-card-meta">
                  {car.categoryName && <span className="car-card-tag"><FiTag size={11}/> {car.categoryName}</span>}
                  <span className="car-card-tag"><FiCalendar size={11}/> {car.year}</span>
                  {car.cityName && <span className="car-card-tag"><FiMapPin size={11}/> {car.cityName}</span>}
                  {car.showroomName && <span className="car-card-tag" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100px' }} title={car.showroomName}><FiMapPin size={11}/> {car.showroomName}</span>}
                </div>
              </div>
              <div className="car-card-footer">
                <div className="car-card-price">
                  <span className="amount">₹{car.dailyPrice?.toLocaleString()}</span>
                  <span className="period"> / day</span>
                </div>
                <button 
                  className="btn btn-primary btn-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!user) {
                      navigate('/login');
                    } else {
                      navigate(`/booking/${car.id}`);
                    }
                  }}
                >
                  Book Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
