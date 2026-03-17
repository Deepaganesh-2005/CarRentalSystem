import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiLogOut, FiGrid, FiMapPin } from 'react-icons/fi';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
        <img
          src="https://st3.depositphotos.com/22052918/32067/v/450/depositphotos_320674452-stock-illustration-letter-mg-slice-colorful-logo.jpg"
          alt="MotoGlide Logo"
          style={{ width: 38, height: 38, borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }}
        />
        <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
          MOTO<span style={{ fontWeight: 900, display: 'inline' }}>GLIDE</span>
          <span className="sub" style={{ fontSize: '0.65rem', letterSpacing: '0.08em' }}>Rent a Car</span>
        </span>
      </Link>
      <div className="navbar-links">
        <Link to="/" className="nav-link">Home</Link>
        <Link to="/cities" className="nav-link"><FiMapPin size={13}/> Locations</Link>
        <Link to="/showrooms" className="nav-link">Showrooms</Link>
        <Link to="/cars" className="nav-link">Cars</Link>
        {user ? (
          <>
            <Link to="/my-bookings" className="nav-link">My Bookings</Link>
            {isAdmin() && (
              <Link to="/admin" className="nav-btn" style={{ marginLeft: '0.5rem' }}>
                <FiGrid size={14} /> Admin Panel
              </Link>
            )}
            <button onClick={handleLogout} className="nav-btn filled" style={{ marginLeft: '0.3rem' }}>
              <FiLogOut size={14} /> Logout
            </button>
          </>
        ) : (
          <Link to="/login" className="nav-btn filled" style={{ marginLeft: '0.5rem' }}>
            <FiUser size={14} /> Login / Sign up
          </Link>
        )}
      </div>
    </nav>
  );
}
