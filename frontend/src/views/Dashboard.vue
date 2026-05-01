<template>
  <div class="dashboard-container">
    <div class="dashboard-header">
      <h1>实验室器材登记管理系统</h1>
      <p class="subtitle">实时监控器材状态与借出情况</p>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon primary">
          <el-icon><Box /></el-icon>
        </div>
        <div class="stat-value">{{ dashboardData.overview?.totalEquipment || 0 }}</div>
        <div class="stat-label">器材种类</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon success">
          <el-icon><CheckCircle /></el-icon>
        </div>
        <div class="stat-value">{{ dashboardData.overview?.totalAvailable || 0 }}</div>
        <div class="stat-label">可用器材</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon warning">
          <el-icon><Document /></el-icon>
        </div>
        <div class="stat-value">{{ dashboardData.overview?.borrowedRecords || 0 }}</div>
        <div class="stat-label">借出记录</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon danger">
          <el-icon><Warning /></el-icon>
        </div>
        <div class="stat-value">{{ dashboardData.overview?.overdueRecords || 0 }}</div>
        <div class="stat-label">逾期记录</div>
      </div>
    </div>

    <div v-if="dashboardData.overdueRecords?.length > 0" class="overdue-alert">
      <div class="alert-title">
        <el-icon><Warning /></el-icon> 有逾期未归还的器材
      </div>
      <div class="alert-content">
        当前有 {{ dashboardData.overdueRecords.length }} 条逾期记录，请及时处理
      </div>
    </div>

    <div class="dashboard-content">
      <div class="dashboard-card">
        <div class="card-header">
          <h3>当前借出记录</h3>
          <el-button type="primary" link @click="goToBorrowForm">
            登记借出 <el-icon><Right /></el-icon>
          </el-button>
        </div>
        <div v-if="dashboardData.recentBorrows?.length > 0">
          <div v-for="item in dashboardData.recentBorrows" :key="item.id" class="borrow-item">
            <div class="borrow-info">
              <div class="borrower">{{ item.borrowerName }}</div>
              <div class="equipment">{{ item.equipment?.name }} x {{ item.quantity }}</div>
              <div class="time">
                借出时间: {{ formatTime(item.borrowTime) }}
                <span v-if="item.expectedReturnTime"> | 预计归还: {{ formatTime(item.expectedReturnTime) }}</span>
              </div>
            </div>
            <span :class="['status-tag', getStatusClass(item)]">
              {{ getStatusText(item) }}
            </span>
          </div>
        </div>
        <div v-else class="empty-state">
          <el-icon class="empty-icon"><DocumentRemove /></el-icon>
          <div class="empty-text">暂无借出记录</div>
        </div>
      </div>

      <div class="dashboard-card">
        <div class="card-header">
          <h3>器材状态统计</h3>
        </div>
        <div ref="chartRef" style="width: 100%; height: 300px;"></div>
      </div>
    </div>

    <div v-if="dashboardData.overdueRecords?.length > 0" class="dashboard-card" style="margin-top: 20px;">
      <div class="card-header">
        <h3>逾期记录</h3>
      </div>
      <div v-for="item in dashboardData.overdueRecords" :key="item.id" class="borrow-item">
        <div class="borrow-info">
          <div class="borrower">{{ item.borrowerName }}</div>
          <div class="equipment">{{ item.equipment?.name }} x {{ item.quantity }}</div>
          <div class="time">
            预计归还时间: {{ formatTime(item.expectedReturnTime) }}
            <span style="color: #f56c6c; margin-left: 10px;">
              已逾期 {{ getOverdueDays(item.expectedReturnTime) }} 天
            </span>
          </div>
        </div>
        <span class="status-tag overdue">逾期</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { statsApi } from '@/api'
import * as echarts from 'echarts'
import dayjs from 'dayjs'

const router = useRouter()
const dashboardData = ref({})
const chartRef = ref(null)
let chartInstance = null
let refreshInterval = null

const loadDashboardData = async () => {
  try {
    const data = await statsApi.getDashboard()
    dashboardData.value = data
    updateChart()
  } catch (error) {
    console.error('加载看板数据失败:', error)
  }
}

const updateChart = () => {
  if (!chartRef.value) return
  
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }

  const statusData = dashboardData.value.statusCounts || []
  const chartData = statusData.map(item => ({
    name: getStatusName(item.status),
    value: item.count
  }))

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'center'
    },
    series: [
      {
        name: '器材状态',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          position: 'outside'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: true
        },
        data: chartData.length > 0 ? chartData : [{ name: '暂无数据', value: 1 }],
        color: chartData.length > 0 ? ['#67c23a', '#e6a23c', '#909399'] : ['#c0c4cc']
      }
    ]
  }

  chartInstance.setOption(option)
}

const getStatusName = (status) => {
  const statusMap = {
    available: '可用',
    maintenance: '维护中',
    unavailable: '不可用'
  }
  return statusMap[status] || status
}

const getStatusClass = (item) => {
  if (item.status === 'borrowed' && item.expectedReturnTime) {
    const now = dayjs()
    const expected = dayjs(item.expectedReturnTime)
    if (now.isAfter(expected)) {
      return 'overdue'
    }
  }
  return item.status
}

const getStatusText = (item) => {
  if (item.status === 'borrowed' && item.expectedReturnTime) {
    const now = dayjs()
    const expected = dayjs(item.expectedReturnTime)
    if (now.isAfter(expected)) {
      return '逾期'
    }
  }
  const statusMap = {
    borrowed: '借出中',
    returned: '已归还',
    overdue: '逾期'
  }
  return statusMap[item.status] || item.status
}

const formatTime = (time) => {
  if (!time) return '-'
  return dayjs(time).format('YYYY-MM-DD HH:mm')
}

const getOverdueDays = (expectedTime) => {
  if (!expectedTime) return 0
  const now = dayjs()
  const expected = dayjs(expectedTime)
  return now.diff(expected, 'day')
}

const goToBorrowForm = () => {
  router.push('/borrow')
}

const handleResize = () => {
  if (chartInstance) {
    chartInstance.resize()
  }
}

onMounted(() => {
  loadDashboardData()
  window.addEventListener('resize', handleResize)
  
  refreshInterval = setInterval(() => {
    loadDashboardData()
  }, 60000)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  if (chartInstance) {
    chartInstance.dispose()
  }
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})
</script>

<style scoped>
</style>
