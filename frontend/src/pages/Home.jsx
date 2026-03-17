import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cityAPI } from '../api';
import { FiMapPin, FiCalendar, FiSearch, FiShield, FiCreditCard, FiSettings, FiRefreshCw, FiCheckCircle } from 'react-icons/fi';

const testimonials = [
  { name: 'Anil Garg', text: 'I booked a car from CaRs for a trip from Chennai to Madurai. The staff was very polite and the car was in superb condition. Highly recommend!', color: '#B5D333' },
  { name: 'Priya Sharma', text: 'The best self-drive rental I\'ve used. Very affordable price and the car was well-maintained. Drop and pickup were hassle-free and smooth!', color: '#3498db' },
  { name: 'Sandeep Singh', text: 'Neat & clean cars, well serviced. Handover & takeaway formalities were clean and simple. CaRs has changed my perception of car rentals.', color: '#e67e22' },
  { name: 'Ravi Kumar', text: 'Great service. Best car rental service in Chennai. We opted for delivery and the delivery was on time. The car was in great condition.', color: '#2ecc71' },
];

export default function Home() {
  const [cities, setCities] = useState([]);
  const [cityId, setCityId] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    cityAPI.getAll().then(r => setCities(r.data.data || [])).catch(() => {});
  }, []);

  const handleSearch = () => {
    if (cityId) navigate(`/cars?cityId=${cityId}`);
    else navigate('/cars');
  };

  return (
    <>
      {/* HERO */}
      <div className="hero">
        <div className="hero-content">
          <div className="hero-text fade-in">
            <h1>Rent A Car From Best Car Rental</h1>
            <p>
              One of the most trusted car rental services. We offer an outstanding model and a wide variety of vehicle options
              at the most competitive rates. Book cars on a daily, weekly, or monthly basis with doorstep delivery.
            </p>
          </div>
          <div className="search-widget fade-in">
            <h3>Find the right car now!</h3>
            <div className="form-group">
              <label><FiMapPin size={13}/> Choose pickup location</label>
              <select className="form-control" value={cityId} onChange={e => setCityId(e.target.value)}>
                <option value="">All Locations</option>
                {cities.map(c => <option key={c.id} value={c.id}>{c.name}, {c.state}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label><FiCalendar size={13}/> Choose date & time</label>
              <input type="date" className="form-control" min={new Date().toISOString().split('T')[0]} />
            </div>
            <button className="btn btn-primary btn-lg" onClick={handleSearch}>
              <FiSearch size={16}/> Go
            </button>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', justifyContent: 'center' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                🚗 Doorstep delivery
              </span>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                📦 Choose your KM Package
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* TESTIMONIALS */}
      <div className="section">
        <h2 className="section-title">Read What Our Customers Have to Say!</h2>
        <p className="section-subtitle">Real experiences from our happy customers</p>
        <div className="testimonial-grid stagger">
          {testimonials.map((t, i) => (
            <div key={i} className="testimonial-card">
              <div className="quote">"</div>
              <p>{t.text}</p>
              <div className="stars">★★★★★ <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>5.0</span></div>
              <div className="author">
                <div className="avatar" style={{ background: t.color }}>{t.name[0]}</div>
                <strong style={{ fontSize: '0.9rem' }}>{t.name}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div style={{ background: 'var(--bg-dark-section)', color: '#fff', padding: '4rem 0' }}>
        <div className="section" style={{ padding: '0 3rem' }}>
          <h2 className="section-title" style={{ color: '#fff' }}>Our Process</h2>
          <p className="section-subtitle" style={{ color: 'rgba(255,255,255,0.6)' }}>Simple steps to get your car</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px,1fr))', gap: '2rem' }}>
            {[
              { step: '01', title: 'Choose Location', desc: 'Select your city and pickup point' },
              { step: '02', title: 'Select Car', desc: 'Browse our wide range of vehicles' },
              { step: '03', title: 'Book & Pay', desc: 'Confirm booking with easy payment' },
              { step: '04', title: 'Drive & Enjoy', desc: 'Pick up the car and hit the road!' },
            ].map((item, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'var(--primary)', color: 'var(--nav-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Poppins', fontSize: '1.3rem', fontWeight: 700, margin: '0 auto 1rem' }}>{item.step}</div>
                <h4 style={{ marginBottom: '0.3rem' }}>{item.title}</h4>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', padding: '3rem 0', textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'Poppins', fontSize: '1.8rem', color: 'var(--nav-bg)', marginBottom: '0.5rem' }}>Ready to hit the road?</h2>
        <p style={{ color: 'rgba(26,29,46,0.7)', marginBottom: '1.5rem' }}>Browse our premium fleet and book your ride today</p>
        <Link to="/cars" className="btn btn-dark btn-lg">Browse Cars</Link>
      </div>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
              <img
                src="https://st3.depositphotos.com/22052918/32067/v/450/depositphotos_320674452-stock-illustration-letter-mg-slice-colorful-logo.jpg"
                alt="MotoGlide Logo"
                style={{ width: 40, height: 40, borderRadius: '8px', objectFit: 'cover' }}
              />
              <h4 style={{ fontSize: '1.5rem', fontFamily: 'Poppins', fontWeight: 800, margin: 0 }}>MOTOGLIDE</h4>
            </div>
            <p style={{ marginTop: '0.5rem' }}>One of the most trusted car rental services offering flexible, affordable rentals across multiple cities.</p>
          </div>
          <div>
            <h4>Cities</h4>
            <p><Link to="/cars?cityId=1">Chennai</Link></p>
            <p><Link to="/cars?cityId=2">Madurai</Link></p>
            <p><Link to="/cars?cityId=3">Trichy</Link></p>
            <p><Link to="/cars?cityId=4">Kanyakumari</Link></p>
            <p><Link to="/cars?cityId=5">Trivandrum</Link></p>
          </div>
          <div>
            <h4>Helpful Links</h4>
            <p><Link to="/">Home</Link></p>
            <p><Link to="/cars">Cars</Link></p>
            <p><Link to="/login">Login</Link></p>
          </div>
          <div>
            <h4>Get in Touch</h4>
            <p>📧 support@carrental.com</p>
            <p>📞 +91 9999900000</p>
          </div>
        </div>
        <div className="footer-bottom">© 2026 CaRs Rental System. All rights reserved.</div>
      </footer>
    </>
  );
}
