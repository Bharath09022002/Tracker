import axios from 'axios';

const API_BASE = 'http://localhost:5001/api';

const api = {
    habits: {
        getAll: () => axios.get(`${API_BASE}/habits`),
        create: (data) => axios.post(`${API_BASE}/habits`, data),
        update: (id, data) => axios.patch(`${API_BASE}/habits/${id}`, data),
        delete: (id) => axios.delete(`${API_BASE}/habits/${id}`),
    },
    tasks: {
        getAll: () => axios.get(`${API_BASE}/tasks`),
        create: (data) => axios.post(`${API_BASE}/tasks`, data),
        update: (id, data) => axios.patch(`${API_BASE}/tasks/${id}`, data),
        delete: (id) => axios.delete(`${API_BASE}/tasks/${id}`),
    },
    health: {
        getAll: () => axios.get(`${API_BASE}/health`),
        create: (data) => axios.post(`${API_BASE}/health`, data),
    },
    mood: {
        getAll: () => axios.get(`${API_BASE}/mood`),
        create: (data) => axios.post(`${API_BASE}/mood`, data),
    },
    productivity: {
        getAll: () => axios.get(`${API_BASE}/productivity`),
        create: (data) => axios.post(`${API_BASE}/productivity`, data),
    },
    notes: {
        getAll: () => axios.get(`${API_BASE}/notes`),
        create: (data) => axios.post(`${API_BASE}/notes`, data),
    },
    stats: {
        getToday: () => axios.get(`${API_BASE}/stats/today`),
    },
    whatsapp: {
        send: (message) => axios.post(`${API_BASE}/whatsapp/send`, { message }),
        sendBriefing: () => axios.post(`${API_BASE}/whatsapp/briefing`),
        sendReview: () => axios.post(`${API_BASE}/whatsapp/review`),
    },
    auth: {
        getUser: () => axios.get(`${API_BASE}/auth/user`),
        updateSettings: (settings) => axios.post(`${API_BASE}/auth/settings`, settings),
    }
};

export default api;
