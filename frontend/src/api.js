import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8080/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  sendOtp: (email, name) => API.post('/auth/send-otp', { email, name }),
  verifyOtp: (email, otp) => API.post('/auth/verify-otp', { email, otp }),
};

// City APIs
export const cityAPI = {
  getAll: () => API.get('/cities'),
  getById: (id) => API.get(`/cities/${id}`),
  create: (data) => API.post('/admin/cities', data),
  update: (id, data) => API.put(`/admin/cities/${id}`, data),
  delete: (id) => API.delete(`/admin/cities/${id}`),
};

// Showroom APIs
export const showroomAPI = {
  getAll: () => API.get('/showrooms'),
  getByCity: (cityId) => API.get(`/showrooms/city/${cityId}`),
  getById: (id) => API.get(`/showrooms/${id}`),
  create: (data) => API.post('/showrooms', data),
  update: (id, data) => API.put(`/showrooms/${id}`, data),
  delete: (id) => API.delete(`/showrooms/${id}`),
};

// Car APIs
export const carAPI = {
  getAll: (params) => API.get('/cars', { params }),
  getById: (id) => API.get(`/cars/${id}`),
  getImages: (id) => API.get(`/cars/${id}/images`),
  create: (data) => API.post('/admin/cars', data),
  update: (id, data) => API.put(`/admin/cars/${id}`, data),
  delete: (id) => API.delete(`/admin/cars/${id}`),
  uploadImage: (id, formData) => API.post(`/admin/cars/${id}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

// Category APIs
export const categoryAPI = {
  getAll: () => API.get('/categories'),
};

// Booking APIs
export const bookingAPI = {
  create: (data) => API.post('/bookings', data),
  getMyBookings: () => API.get('/bookings/my'),
  getAllBookings: () => API.get('/admin/bookings'),
  cancel: (id) => API.put(`/bookings/${id}/cancel`),
};

// Payment APIs
export const paymentAPI = {
  advance: (bookingId, data) => API.post(`/payments/advance/${bookingId}`, data),
  rental: (bookingId, data) => API.post(`/payments/rental/${bookingId}`, data),
};

// Return APIs
export const returnAPI = {
  processReturn: (bookingId, data) => API.post(`/admin/bookings/${bookingId}/return`, data),
};

// Maintenance APIs
export const maintenanceAPI = {
  getAll: () => API.get('/admin/maintenance'),
  create: (data) => API.post('/admin/maintenance', data),
};

// Invoice APIs
export const invoiceAPI = {
  getByBookingId: (bookingId) => API.get(`/invoices/${bookingId}`),
};

// Report APIs
export const reportAPI = {
  revenue: () => API.get('/admin/reports/revenue'),
  bookings: () => API.get('/admin/reports/bookings'),
  cars: () => API.get('/admin/reports/cars'),
};

// Review APIs
export const reviewAPI = {
  getByCarId: (carId) => API.get(`/reviews/car/${carId}`),
  create: (data) => API.post('/reviews', data),
};

// Coupon APIs
export const couponAPI = {
  getValid: () => API.get('/coupons/valid'),
  getAll: () => API.get('/coupons'),
  create: (data) => API.post('/admin/coupons', data),
  delete: (id) => API.delete(`/admin/coupons/${id}`),
  apply: (bookingId, code) => API.post(`/bookings/${bookingId}/apply-coupon`, { code }),
  getApplied: (bookingId) => API.get(`/bookings/${bookingId}/coupon`),
};

export default API;

