import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI, cityAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiPhone, FiShield, FiArrowRight, FiRefreshCw } from 'react-icons/fi';

const CAR_SLIDES = [
  { url: 'https://imgd.aeplcdn.com/1056x594/n/gonrueb_1779977.jpg?q=80', name: 'Mercedes E-Class' },
  { url: 'https://imgd.aeplcdn.com/1056x594/n/e1qiceb_1758021.jpg?q=80', name: 'BMW 5 Series' },
  { url: 'https://stimg.cardekho.com/images/carexteriorimages/930x620/Toyota/Fortuner/10904/1755846017683/front-left-side-47.jpg', name: 'Toyota Fortuner' },
  { url: 'https://images.autox.com/uploads/cars/2024/01/hyundai-creta-500x261.jpg', name: 'Hyundai Creta' },
  { url: 'https://stimg.cardekho.com/images/carexteriorimages/930x620/Hyundai/Verna/8703/1755774556647/front-left-side-47.jpg', name: 'Hyundai Verna' },
];

// Step constants
const STEP_FORM   = 'FORM';    // fill details
const STEP_OTP    = 'OTP';     // enter OTP
const STEP_DONE   = 'DONE';    // registered

export default function Register() {
  const [step, setStep]       = useState(STEP_FORM);
  const [form, setForm]       = useState({ name: '', email: '', phone: '', password: '', cityId: '' });
  const [otp, setOtp]         = useState(['', '', '', '', '', '']);
  const [cities, setCities]   = useState([]);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);
  const otpRefs = useRef([]);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { cityAPI.getAll().then(r => setCities(r.data.data || [])).catch(() => {}); }, []);

  // Car slideshow
  useEffect(() => {
    const timer = setInterval(() => {
      setAnimating(true);
      setTimeout(() => { setCurrent(p => (p + 1) % CAR_SLIDES.length); setAnimating(false); }, 500);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  // Resend countdown
  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer(r => r - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  // ── Step 1: Submit form and request OTP ──────────────────────────────────
  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!form.email || !form.name || !form.password) {
      toast.error('Please fill all required fields'); return;
    }
    setLoading(true);
    try {
      await authAPI.sendOtp(form.email, form.name);
      toast.success(`OTP sent to ${form.email}! Check your inbox.`);
      setStep(STEP_OTP);
      setResendTimer(60);
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally { setLoading(false); }
  };

  // ── Step 2: Verify OTP ────────────────────────────────────────────────────
  const handleVerifyOtp = async () => {
    const otpVal = otp.join('');
    if (otpVal.length < 6) { toast.error('Please enter the complete 6-digit OTP'); return; }
    setLoading(true);
    try {
      await authAPI.verifyOtp(form.email, otpVal);
      toast.success('OTP verified! Creating your account...');
      // Step 3: Register
      const payload = { ...form, cityId: form.cityId ? Number(form.cityId) : null };
      const res = await authAPI.register(payload);
      const data = res.data.data;
      login(data, data.token);
      toast.success('Account created successfully! Welcome!');
      navigate('/cities');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid or expired OTP');
      setOtp(['', '', '', '', '', '']);
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } finally { setLoading(false); }
  };

  // ── Resend OTP ─────────────────────────────────────────────────────────────
  const handleResend = async () => {
    if (resendTimer > 0) return;
    setLoading(true);
    try {
      await authAPI.sendOtp(form.email, form.name);
      toast.success('OTP resent!');
      setOtp(['', '', '', '', '', '']);
      setResendTimer(60);
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resend OTP');
    } finally { setLoading(false); }
  };

  // OTP input key handling
  const handleOtpChange = (idx, val) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[idx] = val.slice(-1);
    setOtp(next);
    if (val && idx < 5) otpRefs.current[idx + 1]?.focus();
    if (next.every(d => d) && next.join('').length === 6) {
      // auto-submit when all digits entered
      setTimeout(() => handleVerifyOtp(), 100);
    }
  };

  const handleOtpKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
    if (e.key === 'Enter') handleVerifyOtp();
  };

  // ── Car Slideshow Panel (shared left side) ─────────────────────────────────
  const LeftPanel = () => (
    <div className="auth-left">
      <div style={{ width: '100%', maxWidth: 420, position: 'relative', marginBottom: '2rem' }}>
        <div style={{ width: '100%', height: 220, borderRadius: 18, overflow: 'hidden', background: 'rgba(255,255,255,0.06)', border: '1.5px solid rgba(181,211,51,0.3)', position: 'relative', boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}>
          <img key={current} src={CAR_SLIDES[current].url} alt={CAR_SLIDES[current].name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', animation: animating ? 'carSlideOut 0.5s ease forwards' : 'carSlideIn 0.6s cubic-bezier(0.22,1,0.36,1) forwards' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10,12,28,0.75) 0%, transparent 55%)' }} />
          <div style={{ position: 'absolute', bottom: 14, left: 18, color: '#fff', fontFamily: 'Poppins', fontWeight: 700, fontSize: '1.1rem', textShadow: '0 2px 8px rgba(0,0,0,0.6)', animation: animating ? 'fadeOut 0.4s ease forwards' : 'carSlideIn 0.7s ease forwards' }}>
            {CAR_SLIDES[current].name}
          </div>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 4, background: 'linear-gradient(to right, transparent, var(--primary), transparent)', animation: 'speedLine 1.5s linear infinite' }} />
        </div>
        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 14 }}>
          {CAR_SLIDES.map((_, i) => (
            <div key={i} onClick={() => setCurrent(i)} style={{ width: i === current ? 22 : 7, height: 7, borderRadius: 4, background: i === current ? 'var(--primary)' : 'rgba(255,255,255,0.3)', transition: 'all 0.4s ease', cursor: 'pointer' }} />
          ))}
        </div>
      </div>
      {step === STEP_FORM && <><h2>Join Us Today!</h2><p>Create an account to start booking premium self-drive cars at the best prices.</p></>}
      {step === STEP_OTP  && <><h2>Check Your Email</h2><p>We sent a 6-digit OTP to <strong style={{ color: 'var(--primary)' }}>{form.email}</strong>. Enter it to verify your identity.</p></>}
      <style>{`
        @keyframes carSlideIn { from { opacity:0; transform:translateX(60px) scale(0.96); } to { opacity:1; transform:translateX(0) scale(1); } }
        @keyframes carSlideOut { from { opacity:1; transform:translateX(0) scale(1); } to { opacity:0; transform:translateX(-60px) scale(0.96); } }
        @keyframes fadeOut { from { opacity:1; } to { opacity:0; } }
        @keyframes speedLine { 0% { transform:scaleX(0); transform-origin:left; } 50% { transform:scaleX(1); transform-origin:left; } 100% { transform:scaleX(0); transform-origin:right; } }
        .otp-box { width:48px; height:56px; text-align:center; font-size:1.5rem; font-weight:700; border:2px solid var(--border,#e2e8f0); border-radius:10px; background:var(--input-bg,#f7fafc); color:var(--text,#2d3748); outline:none; transition:all 0.2s; font-family:monospace; }
        .otp-box:focus { border-color:var(--primary,#5a67d8); box-shadow:0 0 0 3px rgba(90,103,216,0.18); background:#fff; }
      `}</style>
    </div>
  );

  // ── STEP: Registration Form ────────────────────────────────────────────────
  if (step === STEP_FORM) return (
    <div className="auth-page">
      <LeftPanel />
      <div className="auth-right">
        <div className="auth-card fade-in">
          <h2>Create Account</h2>
          <p className="subtitle">Fill in your details to get started</p>

          {/* Progress indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--primary,#5a67d8)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>1</div>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--primary,#5a67d8)' }}>Details</span>
            </div>
            <div style={{ flex: 1, height: 2, background: '#e2e8f0', borderRadius: 2 }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#e2e8f0', color: '#a0aec0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>2</div>
              <span style={{ fontSize: 12, color: '#a0aec0' }}>Verify OTP</span>
            </div>
          </div>

          <form onSubmit={handleSendOtp}>
            <div className="form-group">
              <label><FiUser size={13}/> Full Name</label>
              <input type="text" className="form-control" placeholder="Enter your name"
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label><FiMail size={13}/> Email</label>
              <input type="email" className="form-control" placeholder="Enter your email"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label><FiPhone size={13}/> Phone</label>
              <input type="tel" className="form-control" placeholder="Enter phone number"
                value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label>City</label>
              <select className="form-control" value={form.cityId} onChange={e => setForm({ ...form, cityId: e.target.value })}>
                <option value="">Select your city</option>
                {cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label><FiLock size={13}/> Password</label>
              <input type="password" className="form-control" placeholder="Create a password"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              {loading ? 'Sending OTP...' : <><FiArrowRight size={16}/> Continue — Get OTP</>}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--primary-dark)', fontWeight: 600 }}>Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );

  // ── STEP: OTP Verification ─────────────────────────────────────────────────
  if (step === STEP_OTP) return (
    <div className="auth-page">
      <LeftPanel />
      <div className="auth-right">
        <div className="auth-card fade-in">
          <div style={{ textAlign: 'center', marginBottom: 8 }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg,#5a67d8,#764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
              <FiShield size={28} color="#fff" />
            </div>
            <h2 style={{ margin: 0 }}>Verify Your Email</h2>
            <p className="subtitle" style={{ margin: '6px 0 0' }}>
              Enter the 6-digit OTP sent to<br/>
              <strong style={{ color: 'var(--primary,#5a67d8)' }}>{form.email}</strong>
            </p>
          </div>

          {/* Progress */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '20px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#38a169', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>✓</div>
              <span style={{ fontSize: 12, color: '#38a169', fontWeight: 600 }}>Details</span>
            </div>
            <div style={{ flex: 1, height: 2, background: 'var(--primary,#5a67d8)', borderRadius: 2 }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--primary,#5a67d8)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>2</div>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--primary,#5a67d8)' }}>Verify OTP</span>
            </div>
          </div>

          {/* OTP boxes */}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', margin: '28px 0' }}>
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={el => otpRefs.current[i] = el}
                className="otp-box"
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={e => handleOtpChange(i, e.target.value)}
                onKeyDown={e => handleOtpKeyDown(i, e)}
                onFocus={e => e.target.select()}
              />
            ))}
          </div>

          <button
            className="btn btn-primary"
            disabled={loading || otp.join('').length < 6}
            onClick={handleVerifyOtp}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            {loading ? 'Verifying...' : <><FiShield size={16}/> Verify &amp; Create Account</>}
          </button>

          {/* Resend */}
          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            {resendTimer > 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                Resend OTP in <strong style={{ color: 'var(--primary)' }}>{resendTimer}s</strong>
              </p>
            ) : (
              <button onClick={handleResend} disabled={loading}
                style={{ background: 'none', border: 'none', color: 'var(--primary-dark,#434190)', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <FiRefreshCw size={13}/> Resend OTP
              </button>
            )}
          </div>

          <div style={{ borderTop: '1px solid var(--border,#e2e8f0)', marginTop: '1rem', paddingTop: '1rem', textAlign: 'center' }}>
            <button onClick={() => setStep(STEP_FORM)}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.85rem' }}>
              ← Back to edit details
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return null;
}
