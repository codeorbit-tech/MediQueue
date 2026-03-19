import axios from 'axios';
import { io } from 'socket.io-client';

const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
const API_URL = isDevelopment ? 'http://localhost:5000/api' : 'https://mediqueue-yq2r.onrender.com/api';
const SOCKET_URL = isDevelopment ? 'http://localhost:5000' : 'https://mediqueue-yq2r.onrender.com';

const api = axios.create({
    baseURL: API_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('mediqueue_auth_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Socket connection
export const socket = io(SOCKET_URL, {
    autoConnect: false, // Connect manually when needed
});

// Clinic API
export const getClinics = () => api.get('/clinics');
export const getAllClinics = () => api.get('/clinics/all');
export const getClinicById = (id) => api.get(`/clinics/${id}`);
export const createClinic = (data) => api.post('/clinics', data);
export const updateClinic = (id, data) => api.put(`/clinics/${id}`, data);
export const toggleClinic = (id) => api.patch(`/clinics/${id}/toggle`);
export const toggleClinicOpen = (id) => api.patch(`/clinics/${id}/toggle-open`);
export const deleteClinic = (id) => api.delete(`/clinics/${id}`);

// Doctor API
export const getAllDoctors = () => api.get('/doctors');
export const getDoctorsByClinic = (clinicId) => api.get(`/doctors?clinicId=${clinicId}`);
export const getDoctorById = (id) => api.get(`/doctors/${id}`);
export const createDoctor = (data) => api.post('/doctors', data);
export const updateDoctor = (id, data) => api.put(`/doctors/${id}`, data);
export const toggleDoctorAvailability = (id) => api.patch(`/doctors/${id}/toggle-availability`);
export const deleteDoctor = (id) => api.delete(`/doctors/${id}`);

// Booking API
export const createBooking = (data) => api.post('/bookings', data);
export const getBookingsByPhone = (phone) => api.get(`/bookings?phone=${phone}`);
export const getAllBookings = () => api.get('/bookings');

// Token Queue// Tokens
export const getClinicQueuesToday = (clinicId) => api.get(`/tokens/clinic/${clinicId}/today`);
export const getDoctorQueueToday = (doctorId, date) => {
    const query = date ? `?date=${date}` : '';
    return api.get(`/tokens/${doctorId}/today${query}`);
};
export const nextToken = (doctorId) => api.post(`/tokens/${doctorId}/next`);
export const skipToken = (doctorId) => api.post(`/tokens/${doctorId}/skip`);
export const registerWalkin = (doctorId, data) => api.post(`/tokens/${doctorId}/walkin`, data);

// Auth API
export const loginAssistant = (credentials) => api.post('/auth/assistant/login', credentials);
export const loginAdmin = (credentials) => api.post('/auth/admin/login', credentials);

// Assistant API
export const getAssistants = () => api.get('/assistants');
export const createAssistant = (data) => api.post('/assistants', data);
export const updateAssistant = (id, data) => api.put(`/assistants/${id}`, data);
export const toggleAssistant = (id) => api.patch(`/assistants/${id}/toggle`);
export const deleteAssistant = (id) => api.delete(`/assistants/${id}`);

export default api;
