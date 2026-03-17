import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookingAPI } from '../api';
import toast from 'react-hot-toast';
import { FiEye, FiXCircle, FiCreditCard, FiFileText } from 'react-icons/fi';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    bookingAPI.getMyBookings().then(r => setBookings(r.data.data || []))
      .catch(() => toast.error('Failed to load bookings')).finally(() => setLoading(false));
  }, []);

  const cancelBooking = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try { await bookingAPI.cancel(id); toast.success('Cancelled'); setBookings(b => b.map(x => x.id === id ? { ...x, status: 'CANCELLED' } : x)); }
    catch { toast.error('Failed'); }
  };

  const filtered = activeTab === 'all' ? bookings : bookings.filter(b => b.status?.toLowerCase() === activeTab);

  if (loading) return <div className="page"><div className="loading"><div className="spinner"></div></div></div>;

  return (
    <div className="page fade-in">
      <div className="container">
        <h1 style={{ marginBottom: '1.5rem' }}>My Bookings</h1>
        <div className="tabs">
          {['all', 'pending', 'confirmed', 'ongoing', 'completed', 'cancelled'].map(t => (
            <button key={t} className={`tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        {filtered.length === 0 ? (
          <div className="empty-state"><div className="icon">📋</div><p>No bookings found</p></div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr><th>ID</th><th>Car</th><th>Dates</th><th>Amount</th><th>Payment</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map(b => (
                  <tr key={b.id}>
                    <td><strong>#{b.id}</strong></td>
                    <td>{b.carBrand} {b.carModel}</td>
                    <td style={{ fontSize: '0.85rem' }}>{b.startDate} → {b.endDate}</td>
                    <td style={{ fontWeight: 600, color: 'var(--primary-dark)' }}>₹{b.rentalAmount?.toLocaleString() || '—'}</td>
                    <td><span className={`badge badge-${b.paymentStatus?.toLowerCase() || 'pending'}`}>{b.paymentStatus || 'N/A'}</span></td>
                    <td><span className={`badge badge-${b.status?.toLowerCase()}`}>{b.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.3rem' }}>
                        <button className="btn btn-sm btn-outline" onClick={() => navigate(`/cars/${b.carId}`)} title="View"><FiEye size={13}/></button>
                        {b.status === 'PENDING' && <button className="btn btn-sm btn-primary" onClick={() => navigate(`/payment/${b.id}?type=advance`)} title="Pay"><FiCreditCard size={13}/></button>}
                        {b.status === 'CONFIRMED' && <button className="btn btn-sm btn-primary" onClick={() => navigate(`/payment/${b.id}?type=rental`)} title="Pay Rental"><FiCreditCard size={13}/></button>}
                        {(b.status === 'COMPLETED') && <button className="btn btn-sm btn-outline" onClick={() => navigate(`/invoice/${b.id}`)} title="Invoice"><FiFileText size={13}/></button>}
                        {b.status === 'PENDING' && <button className="btn btn-sm btn-danger" onClick={() => cancelBooking(b.id)} title="Cancel"><FiXCircle size={13}/></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
