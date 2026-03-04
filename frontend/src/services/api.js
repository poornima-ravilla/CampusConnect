// import axios from 'axios';

// const API_BASE_URL = 'http://localhost:8080/api';

// const api = axios.create({
//   baseURL: API_BASE_URL,
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// api.interceptors.request.use((config) => {
//   const user = JSON.parse(localStorage.getItem('user') || '{}');
//   if (user.token) {
//     config.headers.Authorization = `Bearer ${user.token}`;
//   }
//   return config;
// });

// export const authAPI = {
//   login: (credentials) => api.post('/auth/login', credentials),
//   register: (userData) => api.post('/auth/register', userData),
// };

// export const bookingAPI = {
//   createBooking: (bookingData) => api.post('/bookings', bookingData),
//   getBookings: () => api.get('/bookings'),
//   getMyBookings: () => api.get('/bookings/my'),
//   getAcceptedBookings: () => api.get('/bookings/accepted'),
//   updateBookingStatus: (id, status) => api.put(`/bookings/${id}/status`, { status }),
// };

// export const adminAPI = {
//   getPendingRegistrations: () => api.get('/admin/registrations/pending'),
//   approveRegistration: (id) => api.put(`/admin/registrations/${id}/approve`),
//   rejectRegistration: (id) => api.put(`/admin/registrations/${id}/reject`),
//   getPendingBookings: () => api.get('/admin/bookings/pending'),
//   approveBooking: (id) => api.put(`/admin/bookings/${id}/approve`),
//   rejectBooking: (id) => api.put(`/admin/bookings/${id}/reject`),
//   getAcceptedBookings: () => api.get('/admin/bookings/accepted'),
// };

// export default api;



import axios from "axios";

const API_BASE_URL = "http://localhost:8080";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach token if available
api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  if (user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

//
// ===================== AUTH =====================
//
export const authAPI = {
  login: (credentials) => api.post("/admin/login", credentials),
  loginStaff: (staffData) => api.post("/staff/login", staffData),
  loginClub: (clubData) => api.post("/club/login", clubData),
  forgotPassword: (data) => api.post("/auth/forgot-password", data),
  resetPassword: (data) => api.post("/auth/reset-password", data),
};

//
// ===================== REGISTRATION =====================
//
export const registrationAPI = {
  registerStaff: (staffData) => api.post("/auth/register/staff", staffData),
  registerClub: (clubData) => api.post("/auth/register/club", clubData),
};

//
// ===================== ADMIN =====================
//
// export const adminAPI = {
//   getPendingStaff: () => api.get("/admin/pending/staff"),
//   getPendingClub: () => api.get("/admin/pending/club"),
//   approveStaff: (id) => api.post(`/admin/approve/staff/${id}`),
//   approveClub: (id) => api.post(`/admin/approve/club/${id}`),
// };


// export const bookingAPI = {
//   createBooking: (bookingData) => api.post('/booking/request', bookingData),
//   getBookings: () => api.get('/bookings'),
//   getMyBookings: () => api.get('/bookings/my'),
//   getAcceptedBookings: () => api.get('/bookings/accepted'),
//   updateBookingStatus: (id, status) => api.put(`/bookings/${id}/status`, { status }),
// };

export const bookingAPI = {
  createBooking: (bookingData) => api.post('/booking/request', bookingData),

  getMyBookings: () => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (!user.id || !user.role) {
    return Promise.reject(new Error("User not logged in or missing ID/role"));
  }

  return api.get('/booking/my', { 
    params: { requesterType: user.role.toUpperCase(), requesterId: user.id } 
  });
},
  getBookingHistory: () => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (!user.id || !user.role) {
      return Promise.reject(new Error("User not logged in or missing ID/role"));
    }
    return api.get('/booking/history', { 
      params: { requesterType: user.role.toUpperCase(), requesterId: user.id } 
    });
  },
  getApprovedBookings: () => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (!user.id || !user.role) {
      return Promise.reject(new Error("User not logged in or missing ID/role"));
    }
    return api.get('/booking/approved', { 
      params: { requesterType: user.role.toUpperCase(), requesterId: user.id } 
    });
  },
  getBookingDetails: (id, source = 'REQUEST') => api.get(`/booking/details/${id}`, { params: { source } }),
  checkAvailability: (params) => api.get('/booking/check-availability', { params }),
  getBookings: () => api.get('/bookings'),
  getAcceptedBookings: () => api.get('/admin/accepted/bookings/upcoming'),
  updateBookingStatus: (id, status) => api.put(`/bookings/${id}/status`, { status }),
};


export const adminAPI = {
  // Pending users
  getPendingRegistrations: async () => {
    const [staffRes, clubRes] = await Promise.all([
      api.get("/admin/pending/staff"),
      api.get("/admin/pending/club"),
    ]);
    return {
      data: [
        ...staffRes.data.map((s) => ({
          id: s.id,
          name: s.name,
          email: s.email,
          role: "staff",
          department: s.department,
        })),
        ...clubRes.data.map((c) => ({
          id: c.id,
          name: c.clubName,
          email: c.contactEmail,
          role: "club",
        })),
      ],
    };
  },

  // Approve/reject users
  approveStaff: (id) => api.post(`/admin/approve/staff/${id}`),
approveClub: (id) => api.post(`/admin/approve/club/${id}`),

// Reject
rejectStaff: (id) => api.post(`/admin/reject/staff/${id}`),
rejectClub: (id) => api.post(`/admin/reject/club/${id}`),

  // Booking actions
  getPendingBookings: () => api.get("/admin/pending/bookings"),
  getAcceptedBookings: () => api.get("/admin/accepted/bookings"),
  getUpcomingAcceptedBookings: () => api.get("/admin/accepted/bookings/upcoming"),
  approveBooking: (id) => api.post(`/admin/approve/booking/${id}`),
  rejectBooking: (id) => api.delete(`/admin/reject/booking/${id}`),
};


export default api;
