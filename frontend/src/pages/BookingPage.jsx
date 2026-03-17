import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { carAPI, bookingAPI, couponAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiCalendar, FiClock, FiMapPin, FiTruck, FiTag, FiX, FiCheck } from 'react-icons/fi';

export default function BookingPage() {
  const { carId } = useParams();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [coupons, setCoupons] = useState([]);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null); // { code, discountPercent }
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [createdBookingId, setCreatedBookingId] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    startDate: '', endDate: '', pickupTime: '10:00', returnTime: '10:00',
    pickupType: 'SELF_PICKUP', deliveryAddress: '',
  });

  useEffect(() => {
    carAPI.getById(carId)
      .then(r => setCar(r.data.data || r.data))
      .catch(() => toast.error('Car not found'))
      .finally(() => setLoading(false));
    // Load valid coupons
    couponAPI.getValid()
      .then(r => setCoupons(r.data.data || []))
      .catch(() => {});
  }, [carId]);

  const getDays = () => {
    if (!form.startDate || !form.endDate) return 0;
    return Math.max(1, Math.ceil((new Date(form.endDate) - new Date(form.startDate)) / 86400000));
  };

  const rentalAmount = car ? getDays() * (car.dailyPrice || 0) : 0;
  const deliveryFee = form.pickupType === 'DELIVERY' ? 500 : 0;
  // backend discount applies strictly to rental Amount
  const discountAmt = appliedCoupon ? Math.round(rentalAmount * (appliedCoupon.discountPercent / 100)) : 0;
  const total = rentalAmount + deliveryFee - discountAmt;
  const advanceAmount = Math.round(total * 0.2);

  // Step 1: create booking → get bookingId → then apply coupon if needed
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast('Please login to continue booking', { icon: '🔒' });
      navigate('/login');
      return;
    }
    if (!form.startDate || !form.endDate) return toast.error('Please select dates');
    setSubmitting(true);
    try {
      const res = await bookingAPI.create({ carId: Number(carId), ...form });
      const newBookingId = res.data.data?.id || res.data.id;
      setCreatedBookingId(newBookingId);

      // Apply the coupon if properly selected
      if (appliedCoupon) {
        await applyCouponToBackend(newBookingId, appliedCoupon.code);
      } else if (couponInput && !appliedCoupon) {
        // If they typed it but didn't click apply, let's try to apply it
        await applyCouponToBackend(newBookingId, couponInput);
      }

      toast.success('Booking created!');
      navigate(`/payment/${newBookingId}?type=advance`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally { setSubmitting(false); }
  };

  // Pre-apply client side to show discount immediately
  const handlePreApply = (codeToApply) => {
    const code = codeToApply || couponInput;
    if (!code?.trim()) return toast.error('Enter a coupon code');
    const valid = coupons.find(c => c.code === code.toUpperCase().trim());
    if (valid) {
       setAppliedCoupon(valid);
       setCouponInput('');
       toast.success(`Coupon ${valid.code} applied locally!`);
    } else {
       toast.error('Invalid or expired coupon code');
    }
  };

  // Real backend apply
  const applyCouponToBackend = async (bookingId, code) => {
    setApplyingCoupon(true);
    try {
      await couponAPI.apply(bookingId, code.toUpperCase().trim());
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply coupon');
    } finally { setApplyingCoupon(false); }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    toast('Coupon removed');
  };

  if (loading) return <div className="page"><div className="loading"><div className="spinner"></div></div></div>;
  if (!car) return <div className="page"><div className="empty-state"><p>Car not found</p></div></div>;

  return (
    <div className="page fade-in">
      <div className="container">
        <h1 style={{ marginBottom: '0.3rem' }}>Book {car.brand} {car.model}</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Fill in booking details below</p>

        <div className="booking-layout">
          <form onSubmit={handleSubmit}>
            {/* Rental Period */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ marginBottom: '1rem' }}><FiCalendar style={{ color: 'var(--primary-dark)' }} /> Rental Period</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Start Date</label>
                  <input type="date" className="form-control" value={form.startDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={e => setForm({ ...form, startDate: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>End Date</label>
                  <input type="date" className="form-control" value={form.endDate}
                    min={form.startDate || new Date().toISOString().split('T')[0]}
                    onChange={e => setForm({ ...form, endDate: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label><FiClock size={13}/> Pickup Time</label>
                  <input type="time" className="form-control" value={form.pickupTime}
                    onChange={e => setForm({ ...form, pickupTime: e.target.value })} />
                </div>
                <div className="form-group">
                  <label><FiClock size={13}/> Return Time</label>
                  <input type="time" className="form-control" value={form.returnTime}
                    onChange={e => setForm({ ...form, returnTime: e.target.value })} />
                </div>
              </div>
            </div>

            {/* Pickup Method */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ marginBottom: '1rem' }}><FiTruck style={{ color: 'var(--primary-dark)' }} /> Pickup Method</h3>
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                {['SELF_PICKUP', 'DELIVERY'].map(type => (
                  <label key={type} style={{
                    flex: 1, padding: '1rem', border: `2px solid ${form.pickupType === type ? 'var(--primary)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius)', cursor: 'pointer', textAlign: 'center', transition: 'var(--transition)',
                    background: form.pickupType === type ? 'rgba(181,211,51,0.05)' : '#fff',
                  }}>
                    <input type="radio" name="pickupType" value={type} checked={form.pickupType === type}
                      onChange={e => setForm({ ...form, pickupType: e.target.value })} style={{ display: 'none' }} />
                    <div style={{ fontSize: '1.5rem', marginBottom: '0.3rem' }}>{type === 'SELF_PICKUP' ? '🏪' : '🚚'}</div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{type === 'SELF_PICKUP' ? 'Self Pickup' : 'Doorstep Delivery'}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{type === 'SELF_PICKUP' ? 'From showroom' : '+₹500 fee'}</div>
                  </label>
                ))}
              </div>
              {form.pickupType === 'DELIVERY' && (
                <div className="form-group">
                  <label><FiMapPin size={13}/> Delivery Address</label>
                  <input type="text" className="form-control" placeholder="Enter your delivery address"
                    value={form.deliveryAddress} onChange={e => setForm({ ...form, deliveryAddress: e.target.value })} required />
                </div>
              )}
            </div>

            {/* ─── COUPON SECTION ─────────────────────────────────── */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ marginBottom: '1rem' }}><FiTag style={{ color: 'var(--primary-dark)' }} /> Apply Coupon</h3>

              {!appliedCoupon ? (
                <>
                  {/* Coupon input */}
                  <div style={{ display: 'flex', gap: '0.6rem', marginBottom: coupons.length > 0 ? '1rem' : 0 }}>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter coupon code (e.g. SAVE20)"
                      value={couponInput}
                      onChange={e => setCouponInput(e.target.value.toUpperCase())}
                      style={{ flex: 1 }}
                    />
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ width: 'auto', padding: '0.7rem 1.2rem', whiteSpace: 'nowrap' }}
                      onClick={() => handlePreApply()}
                      disabled={!couponInput.trim()}
                    >
                      Apply
                    </button>
                  </div>

                  {/* Available coupons list */}
                  {coupons.length > 0 && (
                    <div>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
                        🏷️ Available offers:
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {coupons.map(c => (
                          <div key={c.id} style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            padding: '0.7rem 1rem',
                            background: 'linear-gradient(135deg, rgba(181,211,51,0.08), rgba(181,211,51,0.03))',
                            border: '1.5px dashed var(--primary)',
                            borderRadius: 'var(--radius-sm)',
                          }}>
                            <div>
                              <span style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: '1rem', color: 'var(--primary-dark)', letterSpacing: 1 }}>
                                {c.code}
                              </span>
                              <span style={{ marginLeft: '0.6rem', fontSize: '0.8rem', color: 'var(--text-body)' }}>
                                — {c.discountPercent}% off
                              </span>
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                                Valid till {c.validTo}
                              </div>
                            </div>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              style={{ width: 'auto' }}
                              onClick={() => handlePreApply(c.code)}
                            >
                              Use
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                /* Applied coupon badge */
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '0.9rem 1.2rem',
                  background: 'rgba(181,211,51,0.12)',
                  border: '2px solid var(--primary)',
                  borderRadius: 'var(--radius-sm)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <FiCheck size={18} style={{ color: 'var(--primary-dark)' }} />
                    <div>
                      <div style={{ fontFamily: 'Poppins', fontWeight: 700, color: 'var(--primary-dark)' }}>
                        {appliedCoupon.code} • {appliedCoupon.discountPercent}% OFF
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-body)' }}>
                        You save ₹{discountAmt.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <button type="button" onClick={removeCoupon} style={{
                    background: 'none', border: 'none', cursor: 'pointer', color: '#e74c3c', padding: '0.3rem',
                  }}>
                    <FiX size={18} />
                  </button>
                </div>
              )}
            </div>
            {/* ───────────────────────────────────────────────────── */}

            <button type="submit" className="btn btn-primary btn-lg"
              style={{ marginTop: '0.5rem', width: '100%' }} disabled={submitting}>
              {submitting ? 'Creating Booking...' : 'Confirm & Pay Advance'}
            </button>
          </form>

          {/* Booking Summary */}
          <div className="booking-summary">
            <h3>Booking Summary</h3>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', background: 'var(--bg-section)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
              {car.images && car.images[0] ? (
                <img src={car.images[0].imageUrl?.startsWith('http') ? car.images[0].imageUrl : `http://localhost:8080${car.images[0].imageUrl}`}
                  alt={car.model} style={{ width: 70, height: 50, objectFit: 'cover', borderRadius: 8 }} />
              ) : <span style={{ fontSize: '2.5rem' }}>🚗</span>}
              <div>
                <div style={{ fontWeight: 600 }}>{car.brand} {car.model}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{car.year} • {car.categoryName}</div>
              </div>
            </div>

            <div className="summary-row"><span className="label">Duration</span><span>{getDays()} day{getDays() !== 1 ? 's' : ''}</span></div>
            <div className="summary-row"><span className="label">Daily Rate</span><span>₹{car.dailyPrice?.toLocaleString()}</span></div>
            <div className="summary-row"><span className="label">Rental Amount</span><span>₹{rentalAmount.toLocaleString()}</span></div>
            {deliveryFee > 0 && <div className="summary-row"><span className="label">Delivery Fee</span><span>₹{deliveryFee}</span></div>}

            {appliedCoupon && (
              <div className="summary-row" style={{ color: '#27ae60' }}>
                <span className="label" style={{ color: '#27ae60' }}>
                  🏷️ Discount ({appliedCoupon.code})
                </span>
                <span style={{ fontWeight: 600 }}>−₹{discountAmt.toLocaleString()}</span>
              </div>
            )}

            <div className="summary-row total">
              <span className="label">Total</span>
              <span className="value">₹{total.toLocaleString()}</span>
            </div>

            {appliedCoupon && (
              <div style={{ padding: '0.6rem 0.8rem', background: 'rgba(39,174,96,0.08)', border: '1px solid rgba(39,174,96,0.25)', borderRadius: 'var(--radius-sm)', marginTop: '0.5rem', fontSize: '0.82rem', color: '#27ae60' }}>
                ✅ Saved ₹{discountAmt.toLocaleString()} with coupon <strong>{appliedCoupon.code}</strong>
              </div>
            )}

            <div style={{ marginTop: '1rem', padding: '0.8rem', background: 'rgba(181,211,51,0.1)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', color: 'var(--primary-dark)' }}>
              💡 Advance payment of <strong>₹{advanceAmount.toLocaleString()}</strong> (20%) required to confirm
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
