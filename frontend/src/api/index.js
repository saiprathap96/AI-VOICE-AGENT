import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401 && !error.config._retry) {
      error.config._retry = true
      const refreshToken = localStorage.getItem('refreshToken')
      if (refreshToken) {
        try {
          const res = await axios.post('/api/auth/refresh', { refreshToken })
          const { accessToken } = res.data.data
          localStorage.setItem('accessToken', accessToken)
          error.config.headers.Authorization = `Bearer ${accessToken}`
          return api(error.config)
        } catch {
          localStorage.removeItem('accessToken')
          localStorage.removeItem('refreshToken')
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(error)
  }
)

// Auth
export const apiAuth = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  refresh: (data) => api.post('/auth/refresh', data),
}

// Calls
export const apiCalls = {
  getCalls: (params) => api.get('/calls', { params }),
  getCall: (id) => api.get(`/calls/${id}`),
  createCall: (data) => api.post('/calls', data),
  updateCall: (id, data) => api.put(`/calls/${id}`, data),
  deleteCall: (id) => api.delete(`/calls/${id}`),
  makeVoiceCall: (data) => api.post('/voice/outbound', data),
  initVoiceWebCall: (data) => api.post('/voice/webcall-init', data),
}

// Leads
export const apiLeads = {
  getLeads: (params) => api.get('/leads', { params }),
  getLead: (id) => api.get(`/leads/${id}`),
  createLead: (data) => api.post('/leads', data),
  updateLead: (id, data) => api.put(`/leads/${id}`, data),
  deleteLead: (id) => api.delete(`/leads/${id}`),
}

// Appointments
export const apiAppointments = {
  getAppointments: (params) => api.get('/appointments', { params }),
  createAppointment: (data) => api.post('/appointments', data),
  updateAppointment: (id, data) => api.put(`/appointments/${id}`, data),
  deleteAppointment: (id) => api.delete(`/appointments/${id}`),
}

// Knowledge Base
export const apiKnowledgeBase = {
  getItems: (params) => api.get('/knowledge-base', { params }),
  createItem: (data) => api.post('/knowledge-base', data),
  updateItem: (id, data) => api.put(`/knowledge-base/${id}`, data),
  deleteItem: (id) => api.delete(`/knowledge-base/${id}`),
}

// Analytics
export const apiAnalytics = {
  getAnalytics: (params) => api.get('/analytics', { params }),
}

// Settings
export const apiSettings = {
  getSettings: () => api.get('/settings'),
  updateSettings: (data) => api.put('/settings', data),
  updateBusiness: (data) => api.put('/settings/business', data),
}

// Usage
export const apiUsage = {
  getUsage: () => api.get('/usage'),
}

// Admin
export const apiAdmin = {
  getUsers: () => api.get('/admin/users'),
  createUser: (data) => api.post('/admin/users', data),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
}

export default api
