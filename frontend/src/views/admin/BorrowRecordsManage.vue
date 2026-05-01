<template>
  <div>
    <div class="page-header">
      <h2>借出记录管理</h2>
    </div>

    <div class="search-bar">
      <el-input
        v-model="searchForm.search"
        placeholder="搜索借用人姓名/学号"
        style="width: 250px"
        clearable
        @clear="loadData"
        @keyup.enter="loadData"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      <el-select
        v-model="searchForm.status"
        placeholder="选择状态"
        clearable
        style="width: 150px"
        @change="loadData"
      >
        <el-option label="借出中" value="borrowed" />
        <el-option label="已归还" value="returned" />
        <el-option label="逾期" value="overdue" />
      </el-select>
      <el-button type="primary" @click="loadData">
        <el-icon><Search /></el-icon> 搜索
      </el-button>
      <el-button @click="exportData">
        <el-icon><Download /></el-icon> 导出
      </el-button>
    </div>

    <div class="table-container">
      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="器材信息" width="200">
          <template #default="scope">
            <div>{{ scope.row.equipment?.name }}</div>
            <div style="font-size: 12px; color: #909399">
              数量: {{ scope.row.quantity }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="borrowerName" label="借用人" width="120" />
        <el-table-column prop="borrowerId" label="学号/工号" width="120" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row)">
              {{ getStatusText(scope.row) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="borrowTime" label="借出时间" width="180">
          <template #default="scope">
            {{ formatTime(scope.row.borrowTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="expectedReturnTime" label="预计归还时间" width="180">
          <template #default="scope">
            {{ formatTime(scope.row.expectedReturnTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="actualReturnTime" label="实际归还时间" width="180">
          <template #default="scope">
            {{ formatTime(scope.row.actualReturnTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button
              v-if="scope.row.status === 'borrowed' || isOverdue(scope.row)"
              type="primary"
              link
              @click="handleReturn(scope.row)"
            >
              归还
            </el-button>
            <el-button type="primary" link @click="handleEdit(scope.row)">
              编辑
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        style="margin-top: 20px; justify-content: flex-end; display: flex"
        @size-change="loadData"
        @current-change="loadData"
      />
    </div>

    <el-dialog
      v-model="editDialogVisible"
      title="编辑借出记录"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="editFormRef"
        :model="editFormData"
        :rules="editRules"
        label-width="120px"
        class="form-dialog"
      >
        <el-form-item label="借用人姓名" prop="borrowerName">
          <el-input v-model="editFormData.borrowerName" placeholder="请输入借用人姓名" />
        </el-form-item>
        <el-form-item label="学号/工号">
          <el-input v-model="editFormData.borrowerId" placeholder="请输入学号/工号（选填）" />
        </el-form-item>
        <el-form-item label="预计归还时间">
          <el-date-picker
            v-model="editFormData.expectedReturnTime"
            type="datetime"
            placeholder="请选择预计归还时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="editFormData.remarks"
            type="textarea"
            placeholder="请输入备注（选填）"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleEditSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { borrowApi } from '@/api'
import dayjs from 'dayjs'

const loading = ref(false)
const submitLoading = ref(false)
const editDialogVisible = ref(false)
const editFormRef = ref(null)
const tableData = ref([])

const searchForm = reactive({
  search: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const editFormData = reactive({
  id: null,
  borrowerName: '',
  borrowerId: '',
  expectedReturnTime: null,
  remarks: ''
})

const editRules = {
  borrowerName: [
    { required: true, message: '请输入借用人姓名', trigger: 'blur' }
  ]
}

const formatTime = (time) => {
  if (!time) return '-'
  return dayjs(time).format('YYYY-MM-DD HH:mm')
}

const isOverdue = (row) => {
  if (row.status !== 'borrowed' || !row.expectedReturnTime) return false
  return dayjs().isAfter(dayjs(row.expectedReturnTime))
}

const getStatusType = (row) => {
  if (isOverdue(row)) return 'danger'
  const typeMap = {
    borrowed: 'primary',
    returned: 'success'
  }
  return typeMap[row.status] || 'info'
}

const getStatusText = (row) => {
  if (isOverdue(row)) return '逾期'
  const textMap = {
    borrowed: '借出中',
    returned: '已归还'
  }
  return textMap[row.status] || row.status
}

const loadData = async () => {
  loading.value = true
  try {
    const params = {
      ...searchForm,
      page: pagination.page,
      limit: pagination.pageSize
    }
    const result = await borrowApi.getAll(params)
    tableData.value = result.records || []
    pagination.total = result.pagination?.total || 0
  } catch (error) {
    console.error('加载数据失败:', error)
  } finally {
    loading.value = false
  }
}

const handleReturn = (row) => {
  const equipmentName = row.equipment?.name || '未知器材'
  ElMessageBox.confirm(`确定要将"${equipmentName}"标记为已归还吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await borrowApi.return(row.id)
      ElMessage.success('归还成功')
      loadData()
    } catch (error) {
      console.error('归还失败:', error)
    }
  }).catch(() => {})
}

const handleEdit = (row) => {
  editFormData.id = row.id
  editFormData.borrowerName = row.borrowerName
  editFormData.borrowerId = row.borrowerId || ''
  editFormData.expectedReturnTime = row.expectedReturnTime ? dayjs(row.expectedReturnTime).toDate() : null
  editFormData.remarks = row.remarks || ''
  editDialogVisible.value = true
}

const handleEditSubmit = async () => {
  if (!editFormRef.value) return

  await editFormRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        const submitData = {
          ...editFormData,
          expectedReturnTime: editFormData.expectedReturnTime
            ? dayjs(editFormData.expectedReturnTime).format('YYYY-MM-DD HH:mm:ss')
            : null
        }
        await borrowApi.update(editFormData.id, submitData)
        ElMessage.success('更新成功')
        editDialogVisible.value = false
        loadData()
      } catch (error) {
        console.error('更新失败:', error)
      } finally {
        submitLoading.value = false
      }
    }
  })
}

const exportData = () => {
  ElMessage.info('导出功能开发中')
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
</style>
