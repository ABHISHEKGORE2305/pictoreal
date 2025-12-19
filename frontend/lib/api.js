import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true
});

// Request interceptor
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user._id) {
      config.headers['X-User-ID'] = user._id;
    }
  }
  return config;
});

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  login: (credentials) => api.post('/login', credentials),
  register: (userData) => api.post('/register', userData),
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('user');
    }
  },
};

// Attendance endpoints
export const attendanceAPI = {
  checkIn: (data) => api.post('/attendance/checkin', data),
  checkOut: (data) => api.post('/attendance/checkout', data),
  getUserAttendance: (userId, params) => 
    api.get(`/attendance/user/${userId}`, { params }),
  getTodayAttendance: () => api.get('/attendance/today'),
};

// Reports endpoints
export const reportsAPI = {
  submitReport: (data) => api.post('/reports', data),
  getUserReports: (userId, params) => 
    api.get(`/reports/user/${userId}`, { params }),
  getTodayReports: () => api.get('/reports/today'),
  updateReport: (reportId, data) => 
    api.put(`/reports/${reportId}`, data),
};

// Leave endpoints
export const leaveAPI = {
  applyLeave: (data) => api.post('/leave', data),
  getUserLeaves: (userId, params) => 
    api.get(`/leave/user/${userId}`, { params }),
  getAllLeaves: (params) => api.get('/leave', { params }),
  updateLeaveStatus: (leaveId, data) => 
    api.put(`/leave/${leaveId}`, data),
  cancelLeave: (leaveId, data) => 
    api.put(`/leave/${leaveId}/cancel`, data),
};

// Dashboard endpoints
export const dashboardAPI = {
  getUserDashboard: (userId) => api.get(`/dashboard/user/${userId}`),
  getAdminDashboard: () => api.get('/dashboard/admin'),
};

export default api;