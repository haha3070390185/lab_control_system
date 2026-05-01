<template>
  <div class="dashboard-container">
    <div class="dashboard-header">
      <h1>器材借出登记</h1>
      <p class="subtitle">请填写以下信息完成器材借出登记</p>
    </div>

    <div class="borrow-form-container">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
        class="form-dialog"
      >
        <el-form-item label="选择器材" prop="equipmentId">
          <el-select
            v-model="formData.equipmentId"
            placeholder="请选择要借出的器材"
            style="width: 100%"
            filterable
            @change="handleEquipmentChange"
          >
            <el-option
              v-for="item in equipmentList"
              :key="item.id"
              :label="`${item.name} (可用: ${item.availableQuantity})`"
              :value="item.id"
              :disabled="item.availableQuantity <= 0 || item.status !== 'available'"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="借出数量" prop="quantity">
          <el-input-number
            v-model="formData.quantity"
            :min="1"
            :max="maxQuantity"
            style="width: 100%"
          />
          <span v-if="selectedEquipment" class="form-tip">
            当前可用数量: {{ selectedEquipment.availableQuantity }}
          </span>
        </el-form-item>

        <el-form-item label="借用人姓名" prop="borrowerName">
          <el-input
            v-model="formData.borrowerName"
            placeholder="请输入借用人姓名"
          />
        </el-form-item>

        <el-form-item label="学号/工号" prop="borrowerId">
          <el-input
            v-model="formData.borrowerId"
            placeholder="请输入学号或工号（选填）"
          />
        </el-form-item>

        <el-form-item label="预计归还时间" prop="expectedReturnTime">
          <el-date-picker
            v-model="formData.expectedReturnTime"
            type="datetime"
            placeholder="请选择预计归还时间"
            style="width: 100%"
            :disabled-date="disabledDate"
          />
        </el-form-item>

        <el-form-item label="备注">
          <el-input
            v-model="formData.remarks"
            type="textarea"
            placeholder="请输入备注信息（选填）"
            :rows="3"
          />
        </el-form-item>

        <el-form-item style="margin-top: 30px;">
          <el-button
            type="primary"
            size="large"
            style="width: 100%"
            :loading="loading"
            @click="handleSubmit"
          >
            确认登记
          </el-button>
        </el-form-item>

        <el-form-item>
          <el-button
            type="default"
            size="large"
            style="width: 100%"
            @click="goToDashboard"
          >
            返回看板
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-dialog
      v-model="successVisible"
      title="登记成功"
      width="400px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <div style="text-align: center; padding: 20px;">
        <el-icon :size="60" color="#67c23a"><SuccessFilled /></el-icon>
        <p style="margin-top: 20px; font-size: 16px;">器材借出登记成功！</p>
      </div>
      <template #footer>
        <el-button type="primary" @click="handleSuccessConfirm">
          继续登记
        </el-button>
        <el-button @click="goToDashboard">返回看板</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { equipmentApi, borrowApi } from '@/api'
import dayjs from 'dayjs'

const router = useRouter()
const formRef = ref(null)
const loading = ref(false)
const successVisible = ref(false)
const equipmentList = ref([])

const formData = reactive({
  equipmentId: null,
  quantity: 1,
  borrowerName: '',
  borrowerId: '',
  expectedReturnTime: null,
  remarks: ''
})

const rules = {
  equipmentId: [
    { required: true, message: '请选择要借出的器材', trigger: 'change' }
  ],
  quantity: [
    { required: true, message: '请输入借出数量', trigger: 'blur' }
  ],
  borrowerName: [
    { required: true, message: '请输入借用人姓名', trigger: 'blur' }
  ]
}

const selectedEquipment = computed(() => {
  if (!formData.equipmentId) return null
  return equipmentList.value.find(item => item.id === formData.equipmentId)
})

const maxQuantity = computed(() => {
  return selectedEquipment.value?.availableQuantity || 1
})

const loadEquipmentList = async () => {
  try {
    const data = await equipmentApi.getAll({ status: 'available' })
    equipmentList.value = data.filter(item => item.availableQuantity > 0)
  } catch (error) {
    console.error('加载器材列表失败:', error)
    ElMessage.error('加载器材列表失败')
  }
}

const handleEquipmentChange = () => {
  if (selectedEquipment.value) {
    if (formData.quantity > selectedEquipment.value.availableQuantity) {
      formData.quantity = selectedEquipment.value.availableQuantity
    }
  }
}

const disabledDate = (time) => {
  return time.getTime() < Date.now() - 8.64e7
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const submitData = {
          ...formData,
          expectedReturnTime: formData.expectedReturnTime 
            ? dayjs(formData.expectedReturnTime).format('YYYY-MM-DD HH:mm:ss')
            : null
        }
        
        await borrowApi.create(submitData)
        successVisible.value = true
      } catch (error) {
        console.error('登记失败:', error)
      } finally {
        loading.value = false
      }
    }
  })
}

const handleSuccessConfirm = () => {
  successVisible.value = false
  resetForm()
}

const resetForm = () => {
  formData.equipmentId = null
  formData.quantity = 1
  formData.borrowerName = ''
  formData.borrowerId = ''
  formData.expectedReturnTime = null
  formData.remarks = ''
  
  if (formRef.value) {
    formRef.value.resetFields()
  }
  
  loadEquipmentList()
}

const goToDashboard = () => {
  successVisible.value = false
  router.push('/dashboard')
}

onMounted(() => {
  loadEquipmentList()
})
</script>

<style scoped>
.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
}
</style>
