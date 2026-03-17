import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiMail, FiLock } from 'react-icons/fi';

const CAR_SLIDES = [
  { url: 'https://stimg.cardekho.com/images/carexteriorimages/930x620/Maruti/Swift/9226/1755777061785/front-left-side-47.jpg', name: 'Maruti Swift' },
  { url: 'https://auto.economictimes.indiatimes.com/files/retail_files/elite-i20-1502362166-prod-var.png', name: 'Hyundai i20' },
  { url: 'https://stimg.cardekho.com/images/carexteriorimages/930x620/Hyundai/Verna/8703/1755774556647/front-left-side-47.jpg', name: 'Hyundai Verna' },
  { url: 'https://images.autox.com/uploads/cars/2024/01/hyundai-creta-500x261.jpg', name: 'Hyundai Creta' },
  { url: 'https://stimg.cardekho.com/images/carexteriorimages/930x620/Toyota/Fortuner/10904/1755846017683/front-left-side-47.jpg', name: 'Toyota Fortuner' },
  { url: 'https://imgd.aeplcdn.com/1056x594/n/gonrueb_1779977.jpg?q=80', name: 'Mercedes E-Class' },
  { url: 'https://imgd.aeplcdn.com/1056x594/n/e1qiceb_1758021.jpg?q=80', name: 'BMW 5 Series' },
  { url: 'https://www.indiacarnews.com/wp-content/uploads/2023/04/Tata-Nexon-EV-Max-Dark-Edition-1.jpg', name: 'Tata Nexon EV' },
  { url: 'https://imgd.aeplcdn.com/642x336/n/cw/ec/102663/baleno-exterior-right-front-three-quarter-69.png?isig=0&q=80', name: 'Maruti Baleno' },
];

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setAnimating(true);
      setTimeout(() => {
        setCurrent(prev => (prev + 1) % CAR_SLIDES.length);
        setAnimating(false);
      }, 500);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.login(form);
      const data = res.data.data;
      login(data, data.token);
      toast.success('Welcome back!');
      navigate(data.role === 'SUPER_ADMIN' || data.role === 'CITY_ADMIN' ? '/admin' : '/cities');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        {/* Animated Car Showcase */}
        <div style={{
          width: '100%', maxWidth: 420,
          position: 'relative', marginBottom: '2rem'
        }}>
          {/* Car image frame */}
          <div style={{
            width: '100%', height: 220,
            borderRadius: 18,
            overflow: 'hidden',
            background: 'rgba(255,255,255,0.06)',
            border: '1.5px solid rgba(181,211,51,0.3)',
            position: 'relative',
            boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
          }}>
            <img
              key={current}
              src={CAR_SLIDES[current].url}
              alt={CAR_SLIDES[current].name}
              style={{
                width: '100%', height: '100%',
                objectFit: 'cover',
                animation: animating
                  ? 'carSlideOut 0.5s ease forwards'
                  : 'carSlideIn 0.6s cubic-bezier(0.22,1,0.36,1) forwards',
              }}
            />
            {/* Gradient overlay */}
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to top, rgba(10,12,28,0.75) 0%, transparent 55%)',
            }} />
            {/* Car name */}
            <div style={{
              position: 'absolute', bottom: 14, left: 18,
              color: '#fff', fontFamily: 'Poppins',
              fontWeight: 700, fontSize: '1.1rem',
              textShadow: '0 2px 8px rgba(0,0,0,0.6)',
              animation: animating ? 'fadeOut 0.4s ease forwards' : 'carSlideIn 0.7s ease forwards',
            }}>
              {CAR_SLIDES[current].name}
            </div>
            {/* Speed lines animation */}
            <div style={{
              position: 'absolute', bottom: 0, left: 0, right: 0, height: 4,
              background: 'linear-gradient(to right, transparent, var(--primary), transparent)',
              animation: 'speedLine 1.5s linear infinite',
            }} />
          </div>

          {/* Dot indicators */}
          <div style={{
            display: 'flex', gap: 6, justifyContent: 'center', marginTop: 14,
          }}>
            {CAR_SLIDES.map((_, i) => (
              <div
                key={i}
                onClick={() => setCurrent(i)}
                style={{
                  width: i === current ? 22 : 7,
                  height: 7,
                  borderRadius: 4,
                  background: i === current ? 'var(--primary)' : 'rgba(255,255,255,0.3)',
                  transition: 'all 0.4s ease',
                  cursor: 'pointer',
                }}
              />
            ))}
          </div>
        </div>

        <h2>Welcome Back!</h2>
        <p>Login to access your bookings, manage your trips, and explore our premium car fleet.</p>

        {/* Animated road lines */}
        <div style={{
          marginTop: '2rem', width: '80%', display: 'flex',
          flexDirection: 'column', gap: 6, opacity: 0.3,
        }}>
          {[100, 70, 50].map((w, i) => (
            <div key={i} style={{
              height: 3, width: `${w}%`,
              background: 'linear-gradient(to right, var(--primary), transparent)',
              borderRadius: 2,
              animation: `roadLine 2s ${i * 0.3}s linear infinite`,
            }} />
          ))}
        </div>

        <style>{`
          @keyframes carSlideIn {
            from { opacity: 0; transform: translateX(60px) scale(0.96); }
            to   { opacity: 1; transform: translateX(0)     scale(1); }
          }
          @keyframes carSlideOut {
            from { opacity: 1; transform: translateX(0)      scale(1); }
            to   { opacity: 0; transform: translateX(-60px) scale(0.96); }
          }
          @keyframes fadeOut {
            from { opacity: 1; } to { opacity: 0; }
          }
          @keyframes speedLine {
            0%   { transform: scaleX(0); transform-origin: left; }
            50%  { transform: scaleX(1); transform-origin: left; }
            100% { transform: scaleX(0); transform-origin: right; }
          }
          @keyframes roadLine {
            0%   { transform: translateX(0);    opacity: 0.8; }
            100% { transform: translateX(30px); opacity: 0; }
          }
        `}</style>
      </div>

      <div className="auth-right">
        <div className="auth-card fade-in">
          <h2>Login Here</h2>
          <p className="subtitle">Enter your credentials to continue</p>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label><FiMail size={13} style={{ marginRight: 4 }}/> Email Address</label>
              <input type="email" className="form-control" placeholder="Enter your email"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label><FiLock size={13} style={{ marginRight: 4 }}/> Password</label>
              <input type="password" className="form-control" placeholder="Enter your password"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: 'var(--primary-dark)', fontWeight: 600 }}>Sign up here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

