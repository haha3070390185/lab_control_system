import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: { title: '数据看板' }
  },
  {
    path: '/borrow',
    name: 'BorrowForm',
    component: () => import('@/views/BorrowForm.vue'),
    meta: { title: '器材借出登记' }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '管理员登录' }
  },
  {
    path: '/admin',
    name: 'AdminLayout',
    component: () => import('@/layouts/AdminLayout.vue'),
    redirect: '/admin/equipment',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'equipment',
        name: 'EquipmentManage',
        component: () => import('@/views/admin/EquipmentManage.vue'),
        meta: { title: '器材管理', requiresAuth: true }
      },
      {
        path: 'borrow-records',
        name: 'BorrowRecordsManage',
        component: () => import('@/views/admin/BorrowRecordsManage.vue'),
        meta: { title: '借出记录管理', requiresAuth: true }
      },
      {
        path: 'users',
        name: 'UserManage',
        component: () => import('@/views/admin/UserManage.vue'),
        meta: { title: '用户管理', requiresAuth: true }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  document.title = to.meta.title ? `${to.meta.title} - 实验室器材登记管理系统` : '实验室器材登记管理系统'
  
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    next('/login')
  } else {
    next()
  }
})

export default router
