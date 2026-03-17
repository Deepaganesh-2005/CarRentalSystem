import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { carAPI, reviewAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiStar, FiCalendar, FiTag, FiMapPin, FiTruck, FiDollarSign, FiHash } from 'react-icons/fi';

export default function CarDetail() {
  const { id } = useParams();
  const [car, setCar] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      carAPI.getById(id),
      reviewAPI.getByCarId(id),
    ]).then(([carRes, revRes]) => {
      setCar(carRes.data.data || carRes.data);
      setReviews(revRes.data.data || []);
    }).catch(() => toast.error('Failed to load car'))
    .finally(() => setLoading(false));
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await reviewAPI.create({ ...reviewForm, carId: Number(id), rating: Number(reviewForm.rating) });
      toast.success('Review submitted!');
      const r = await reviewAPI.getByCarId(id);
      setReviews(r.data.data || []);
      setReviewForm({ rating: 5, comment: '' });
    } catch { toast.error('Failed to submit review'); }
  };

  if (loading) return <div className="page"><div className="loading"><div className="spinner"></div></div></div>;
  if (!car) return <div className="page"><div className="empty-state"><p>Car not found</p></div></div>;

  return (
    <div className="page fade-in">
      <div className="container">
        <div className="car-detail-layout">
          <div className="car-detail-images">
            {car.images && car.images.length > 0 ? (
              <img
                src={car.images[0].imageUrl?.startsWith('http') ? car.images[0].imageUrl : `http://localhost:8080${car.images[0].imageUrl}`}
                alt={car.model}
                style={{ width: '100%', borderRadius: 'var(--radius)', objectFit: 'cover', maxHeight: 340 }}
                onError={e => { e.target.style.display='none'; }}
              />
            ) : <span style={{ fontSize: '6rem' }}>🚗</span>}
          </div>
          <div>
            <p style={{ color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, fontSize: '0.85rem', marginBottom: '0.3rem' }}>{car.brand}</p>
            <h1 style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>{car.model}</h1>
            <span className={`badge badge-${car.status?.toLowerCase() === 'available' ? 'confirmed' : 'cancelled'}`} style={{ marginBottom: '1rem', display: 'inline-block' }}>{car.status}</span>
            <p style={{ color: 'var(--text-body)', lineHeight: 1.7, marginBottom: '1.5rem' }}>{car.description || 'Premium self-drive car available for daily, weekly, and monthly rentals.'}</p>

            <div className="car-detail-specs" style={{ marginBottom: '1.5rem' }}>
              <div className="spec-item"><div className="spec-label"><FiTag size={13}/> Category</div><div className="spec-value">{car.categoryName || 'N/A'}</div></div>
              <div className="spec-item"><div className="spec-label"><FiCalendar size={13}/> Year</div><div className="spec-value">{car.year}</div></div>
              <div className="spec-item"><div className="spec-label"><FiMapPin size={13}/> City</div><div className="spec-value">{car.cityName || 'N/A'}</div></div>
              <div className="spec-item"><div className="spec-label"><FiMapPin size={13}/> Showroom</div><div className="spec-value">{car.showroomName || 'N/A'}</div></div>
              <div className="spec-item"><div className="spec-label"><FiHash size={13}/> Reg. No</div><div className="spec-value">{car.registrationNumber || 'N/A'}</div></div>
            </div>

            <div style={{ display: 'flex', gap: '2rem', background: 'var(--bg-section)', padding: '1.2rem', borderRadius: 'var(--radius)', marginBottom: '1.5rem', border: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Daily Rate</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: 'Poppins', color: 'var(--primary-dark)' }}>₹{car.dailyPrice?.toLocaleString()}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Weekly Rate</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: 'Poppins', color: 'var(--primary-dark)' }}>₹{car.weeklyPrice?.toLocaleString()}</div>
              </div>
            </div>

            {car.status === 'AVAILABLE' && (
              <button 
                className="btn btn-primary btn-lg" 
                style={{ width: '100%' }}
                onClick={() => {
                  if (!user) {
                    toast('Please login to book a car', { icon: '🔒' });
                    navigate('/login');
                  } else {
                    navigate(`/booking/${car.id}`);
                  }
                }}
              >
                <FiTruck size={16}/> Book This Car
              </button>
            )}
          </div>
        </div>

        {/* Reviews */}
        <div style={{ marginTop: '3rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Customer Reviews ({reviews.length})</h2>
          {user && (
            <form onSubmit={submitReview} className="card" style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Leave a Review</h3>
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Rating</label>
                  <select className="form-control" value={reviewForm.rating} onChange={e => setReviewForm({ ...reviewForm, rating: e.target.value })}>
                    {[5,4,3,2,1].map(r => <option key={r} value={r}>{r} Star{r>1?'s':''}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                  <label>Comment</label>
                  <input type="text" className="form-control" placeholder="Share your experience..."
                    value={reviewForm.comment} onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })} required />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: 'auto' }}>Submit Review</button>
            </form>
          )}
          <div style={{ display: 'grid', gap: '1rem' }}>
            {reviews.map(r => (
              <div key={r.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <strong>{r.userName}</strong>
                  <span style={{ color: '#f1c40f' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</span>
                </div>
                <p style={{ color: 'var(--text-body)', fontSize: '0.9rem' }}>{r.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
