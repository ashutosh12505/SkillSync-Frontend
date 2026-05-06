import axios from 'axios'

const API_BASE_URL = '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor to add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth APIs
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (name, email, password, role = 'ROLE_LEARNER') => 
    api.post('/auth/register', { name, email, password, role })
}

// User APIs
export const userAPI = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  getByEmail: (email) => api.get(`/users/email/${email}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`)
}

// Mentor APIs
export const mentorAPI = {
  getAll: () => api.get('/mentors'),
  getTop: () => api.get('/mentors/top'),
  search: (skill) => api.get(`/mentors/search/${skill}`),
  apply: (data) => api.post('/mentors/apply', data),
  getPending: () => api.get('/mentors/pending'),
  getAllForAdmin: () => api.get('/mentors/all'),
  approve: (id) => api.put(`/mentors/${id}/approve`),
  reject: (id) => api.put(`/mentors/${id}/reject`),
  update: (id, data) => api.put(`/mentors/${id}`, data),
  delete: (id) => api.delete(`/mentors/${id}`)
}

// Session APIs
export const sessionAPI = {
  getByUser: (userId) => api.get(`/sessions/user/${userId}`),
  getByMentor: (mentorId) => api.get(`/sessions/mentor/${mentorId}`),
  getById: (id) => api.get(`/sessions/${id}`),
  create: (data) => api.post('/sessions', data),
  accept: (id) => api.put(`/sessions/${id}/accept`),
  reject: (id) => api.put(`/sessions/${id}/reject`),
  complete: (id) => api.put(`/sessions/${id}/complete`),
  cancel: (id) => api.put(`/sessions/${id}/cancel`)
}

// Group APIs
export const groupAPI = {
  getAll: () => api.get('/groups'),
  search: (q) => api.get(`/groups?q=${q}`),
  bySkill: (skill) => api.get(`/groups?skill=${skill}`),
  getById: (id) => api.get(`/groups/${id}`),
  create: (data) => api.post('/groups', data),
  join: (id) => api.post(`/groups/${id}/join`),
  leave: (id) => api.post(`/groups/${id}/leave`),
  getMembers: (id) => api.get(`/groups/${id}/members`),
  getMemberCount: (id) => api.get(`/groups/${id}/members/count`),
  getMyGroups: () => api.get('/groups/my'),
  delete: (id) => api.delete(`/groups/${id}`)
}

// Review APIs
export const reviewAPI = {
  getByMentor: (mentorId) => api.get(`/reviews/mentor/${mentorId}`),
  getAverage: (mentorId) => api.get(`/reviews/mentor/${mentorId}/average`),
  create: (data) => api.post('/reviews', data),
  delete: (id) => api.delete(`/reviews/${id}`)
}

// Skill APIs
export const skillAPI = {
  getAll: () => api.get('/skills'),
  getByName: (name) => api.get(`/skills/name/${name}`),
  getByMentor: (mentorId) => api.get(`/skills/mentor/${mentorId}`),
  create: (data) => api.post('/skills', data),
  update: (data) => api.put('/skills', data),
  delete: (id) => api.delete(`/skills/${id}`)
}

export default api
