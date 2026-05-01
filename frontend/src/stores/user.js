import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const admin = ref(JSON.parse(localStorage.getItem('admin') || 'null'))

  const isLoggedIn = computed(() => !!token.value)
  const isSuperAdmin = computed(() => admin.value?.role === 'super_admin')

  function setToken(newToken) {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  function setAdmin(adminData) {
    admin.value = adminData
    localStorage.setItem('admin', JSON.stringify(adminData))
  }

  function login(token, adminData) {
    setToken(token)
    setAdmin(adminData)
  }

  function logout() {
    token.value = ''
    admin.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('admin')
  }

  return {
    token,
    admin,
    isLoggedIn,
    isSuperAdmin,
    setToken,
    setAdmin,
    login,
    logout
  }
})
