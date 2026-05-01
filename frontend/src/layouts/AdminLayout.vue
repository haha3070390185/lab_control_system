<template>
  <el-container class="admin-layout">
    <el-header class="admin-header">
      <div class="logo">
        <el-icon><Box /></el-icon> 实验室器材管理系统
      </div>
      <div class="user-info">
        <span class="username">{{ userStore.admin?.realName || userStore.admin?.username }}</span>
        <el-button type="text" @click="handleLogout">
          <el-icon><SwitchButton /></el-icon> 退出登录
        </el-button>
      </div>
    </el-header>
    
    <el-container>
      <el-aside width="200px" class="admin-sidebar">
        <el-menu
          :default-active="activeMenu"
          router
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="#409eff"
        >
          <el-menu-item index="/admin/equipment">
            <el-icon><Box /></el-icon>
            <span>器材管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/borrow-records">
            <el-icon><Document /></el-icon>
            <span>借出记录</span>
          </el-menu-item>
          <el-menu-item v-if="userStore.isSuperAdmin" index="/admin/users">
            <el-icon><User /></el-icon>
            <span>用户管理</span>
          </el-menu-item>
          <el-menu-item index="/dashboard">
            <el-icon><DataBoard /></el-icon>
            <span>数据看板</span>
          </el-menu-item>
          <el-menu-item index="/borrow">
            <el-icon><Edit /></el-icon>
            <span>借出登记</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      
      <el-main class="admin-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const activeMenu = computed(() => route.path)

const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore.logout()
    ElMessage.success('已退出登录')
    router.push('/login')
  }).catch(() => {})
}
</script>

<style scoped>
.admin-layout {
  height: 100vh;
}

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  padding: 0 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  height: 60px;
  line-height: 60px;
}

.logo {
  font-size: 20px;
  font-weight: 600;
  color: #409eff;
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.username {
  color: #303133;
}

.admin-sidebar {
  background: #304156;
}

.admin-content {
  background: #f5f7fa;
  padding: 20px;
  overflow-y: auto;
}
</style>
