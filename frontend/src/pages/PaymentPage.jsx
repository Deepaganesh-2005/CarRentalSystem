import { useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { paymentAPI } from '../api';
import toast from 'react-hot-toast';
import { FiCreditCard, FiCheck } from 'react-icons/fi';

export default function PaymentPage() {
  const { bookingId } = useParams();
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type') || 'advance';
  const [method, setMethod] = useState('UPI');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handlePayment = async () => {
    setLoading(true);
    try {
      if (type === 'advance') await paymentAPI.advance(bookingId, { method, transactionRef: `TXN-${Date.now()}` });
      else await paymentAPI.rental(bookingId, { method, transactionRef: `TXN-${Date.now()}` });
      toast.success('Payment successful!');
      navigate('/my-bookings');
    } catch (err) { toast.error(err.response?.data?.message || 'Payment failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="page fade-in">
      <div className="container" style={{ maxWidth: 550, margin: '0 auto' }}>
        <div className="card" style={{ borderTop: '4px solid var(--primary)' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'rgba(181,211,51,0.12)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', marginBottom: '0.8rem' }}>
              <FiCreditCard />
            </div>
            <h2>{type === 'advance' ? 'Advance Payment' : 'Rental Payment'}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Booking #{bookingId}</p>
          </div>

          <div className="form-group">
            <label>Payment Method</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
              {['UPI', 'CARD', 'NET_BANKING', 'CASH'].map(m => (
                <label key={m} style={{
                  padding: '1rem', border: `2px solid ${method === m ? 'var(--primary)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius)', cursor: 'pointer', textAlign: 'center', transition: 'var(--transition)',
                  background: method === m ? 'rgba(181,211,51,0.05)' : '#fff', fontWeight: method === m ? 600 : 400,
                }}>
                  <input type="radio" name="method" value={m} checked={method === m}
                    onChange={e => setMethod(e.target.value)} style={{ display: 'none' }} />
                  <div style={{ fontSize: '1.3rem', marginBottom: '0.2rem' }}>
                    {m === 'UPI' ? '📱' : m === 'CARD' ? '💳' : m === 'NET_BANKING' ? '🏦' : '💵'}
                  </div>
                  <div style={{ fontSize: '0.8rem' }}>{m.replace('_', ' ')}</div>
                  {method === m && <FiCheck style={{ color: 'var(--primary-dark)', marginTop: '0.3rem' }} />}
                </label>
              ))}
            </div>
          </div>

          <button className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: '1.5rem' }} onClick={handlePayment} disabled={loading}>
            {loading ? 'Processing...' : `Pay Now`}
          </button>
        </div>
      </div>
    </div>
  );
}
