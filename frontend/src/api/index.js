import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use(
  (config) => {
    const userStore = useUserStore()
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    const userStore = useUserStore()
    
    if (error.response) {
      switch (error.response.status) {
        case 401:
          ElMessage.error('登录已过期，请重新登录')
          userStore.logout()
          window.location.href = '/login'
          break
        case 403:
          ElMessage.error('没有权限执行此操作')
          break
        case 404:
          ElMessage.error('请求的资源不存在')
          break
        case 500:
          ElMessage.error('服务器错误')
          break
        default:
          ElMessage.error(error.response.data?.message || '请求失败')
      }
    } else {
      ElMessage.error('网络错误，请检查网络连接')
    }
    
    return Promise.reject(error)
  }
)

export const authApi = {
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  register: (data) => api.post('/auth/register', data),
  changePassword: (data) => api.put('/auth/password', data)
}

export const equipmentApi = {
  getAll: (params) => api.get('/equipment', { params }),
  getById: (id) => api.get(`/equipment/${id}`),
  create: (data) => api.post('/equipment', data),
  update: (id, data) => api.put(`/equipment/${id}`, data),
  delete: (id) => api.delete(`/equipment/${id}`)
}

export const borrowApi = {
  getAll: (params) => api.get('/borrow', { params }),
  getById: (id) => api.get(`/borrow/${id}`),
  create: (data) => api.post('/borrow', data),
  update: (id, data) => api.put(`/borrow/${id}`, data),
  return: (id) => api.put(`/borrow/${id}/return`)
}

export const statsApi = {
  getOverview: () => api.get('/stats/overview'),
  getEquipmentStatus: () => api.get('/stats/equipment-status'),
  getBorrowTrend: (params) => api.get('/stats/borrow-trend', { params }),
  getOverdue: () => api.get('/stats/overdue'),
  getDashboard: () => api.get('/stats/dashboard')
}

export default api
