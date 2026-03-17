import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import CitySelection from './pages/CitySelection';
import CarListing from './pages/CarListing';
import CarDetail from './pages/CarDetail';
import BookingPage from './pages/BookingPage';
import MyBookings from './pages/MyBookings';
import PaymentPage from './pages/PaymentPage';
import InvoicePage from './pages/InvoicePage';
import AdminDashboard from './pages/AdminDashboard';
import ShowroomListing from './pages/ShowroomListing';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page"><div className="loading"><div className="spinner"></div></div></div>;
  return user ? children : <Navigate to="/login" />;
}

function AdminRoute({ children }) {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return <div className="page"><div className="loading"><div className="spinner"></div></div></div>;
  return user && isAdmin() ? children : <Navigate to="/" />;
}

function AppRoutes() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/cities" element={<CitySelection />} />
        <Route path="/showrooms" element={<ShowroomListing />} />
        <Route path="/cars" element={<CarListing />} />
        <Route path="/cars/:id" element={<CarDetail />} />
        <Route path="/booking/:carId" element={<ProtectedRoute><BookingPage /></ProtectedRoute>} />
        <Route path="/my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
        <Route path="/payment/:bookingId" element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} />
        <Route path="/invoice/:bookingId" element={<ProtectedRoute><InvoicePage /></ProtectedRoute>} />
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{ style: { fontFamily: 'Inter', borderRadius: '12px', background: '#1a1d2e', color: '#fff' } }} />
      </AuthProvider>
    </BrowserRouter>
  );
}
