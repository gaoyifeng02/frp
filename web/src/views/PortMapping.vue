<template>
  <div class="port-mapping">
    <div class="page-header">
      <div class="header-left">
        <el-button type="primary" @click="showAddDialog = true">
          <el-icon><Plus /></el-icon>
          添加端口映射
        </el-button>
      </div>
      <div class="header-right">
        <el-input
          v-model="searchText"
          placeholder="按本机IP或别名搜索"
          style="width: 200px; margin-right: 10px"
          clearable
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-button @click="refreshList">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <el-table :data="filteredMappingList" style="width: 100%" v-loading="loading">
      <el-table-column type="index" label="序号" width="60" />
      <el-table-column prop="localAlias" label="本机别名" width="120" />
      <el-table-column prop="localIp" label="本机IP" width="130" />
      <el-table-column prop="localPort" label="本地端口" width="100" />
      <el-table-column prop="remotePort" label="远端端口" width="100" />
      <el-table-column prop="remoteIp" label="远端IP" width="130" />
      <el-table-column prop="protocol" label="协议类型" width="100">
        <template #default="{ row }">
          <el-tag :type="row.protocol === 'tcp' ? 'primary' : 'success'">
            {{ row.protocol.toUpperCase() }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 'active' ? 'success' : 'danger'">
            {{ row.status === 'active' ? '活跃' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="accessCount" label="访问次数" width="100" />
      <el-table-column prop="createTime" label="创建时间" width="160" />
      <el-table-column label="操作" width="200">
        <template #default="{ row }">
          <el-button 
            size="small" 
            :type="row.status === 'active' ? 'warning' : 'success'"
            @click="toggleStatus(row)"
          >
            {{ row.status === 'active' ? '停用' : '启用' }}
          </el-button>
          <el-button size="small" @click="editMapping(row)">编辑</el-button>
          <el-button size="small" type="danger" @click="deleteMapping(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加/编辑端口映射对话框 -->
    <el-dialog
      :title="editingMapping ? '编辑端口映射' : '添加端口映射'"
      v-model="showAddDialog"
      width="500px"
    >
      <el-form :model="mappingForm" :rules="mappingRules" ref="mappingFormRef" label-width="100px">
        <el-form-item label="本机" prop="localMachine">
          <el-select v-model="mappingForm.localMachine" placeholder="选择本机" @change="onLocalMachineChange">
            <el-option
              v-for="machine in localMachines"
              :key="machine.id"
              :label="`${machine.alias || machine.ip} (${machine.ip})`"
              :value="machine.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="本地端口" prop="localPort">
          <el-input-number v-model="mappingForm.localPort" :min="1" :max="65535" />
        </el-form-item>
        <el-form-item label="远端端口" prop="remotePort">
          <el-input-number v-model="mappingForm.remotePort" :min="1" :max="65535" />
        </el-form-item>
        <el-form-item label="协议类型" prop="protocol">
          <el-select v-model="mappingForm.protocol" placeholder="选择协议">
            <el-option label="TCP" value="tcp" />
            <el-option label="UDP" value="udp" />
            <el-option label="HTTP" value="http" />
            <el-option label="HTTPS" value="https" />
          </el-select>
        </el-form-item>
        <el-form-item label="自定义域名" prop="customDomain" v-if="mappingForm.protocol === 'http' || mappingForm.protocol === 'https'">
          <el-input v-model="mappingForm.customDomain" placeholder="可选，如：example.com" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="saveMapping">确定</el-button>
        <el-button type="success" @click="saveAndRestart" v-if="!editingMapping">
          保存并重启FRP
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'

const loading = ref(false)
const showAddDialog = ref(false)
const editingMapping = ref(null)
const mappingFormRef = ref()
const searchText = ref('')

const mappingList = ref([
  {
    id: 1,
    localAlias: '开发机器1',
    localIp: '192.168.1.100',
    localPort: 3000,
    remotePort: 8001,
    remoteIp: '47.98.123.456',
    protocol: 'tcp',
    status: 'active',
    accessCount: 1250,
    createTime: '2024-01-15 10:30:00'
  },
  {
    id: 2,
    localAlias: '开发机器1',
    localIp: '192.168.1.100',
    localPort: 80,
    remotePort: 8002,
    remoteIp: '47.98.123.456',
    protocol: 'http',
    status: 'active',
    accessCount: 856,
    createTime: '2024-01-15 11:15:00'
  }
])

const localMachines = ref([
  { id: 1, alias: '开发机器1', ip: '192.168.1.100' },
  { id: 2, alias: '', ip: '192.168.1.101' }
])

const mappingForm = reactive({
  localMachine: '',
  localPort: null,
  remotePort: null,
  protocol: 'tcp',
  customDomain: ''
})

const mappingRules = {
  localMachine: [{ required: true, message: '请选择本机', trigger: 'change' }],
  localPort: [{ required: true, message: '请输入本地端口', trigger: 'blur' }],
  remotePort: [{ required: true, message: '请输入远端端口', trigger: 'blur' }],
  protocol: [{ required: true, message: '请选择协议类型', trigger: 'change' }]
}

const filteredMappingList = computed(() => {
  if (!searchText.value) return mappingList.value
  
  return mappingList.value.filter(item => 
    item.localAlias.toLowerCase().includes(searchText.value.toLowerCase()) ||
    item.localIp.includes(searchText.value)
  )
})

const resetForm = () => {
  Object.assign(mappingForm, {
    localMachine: '',
    localPort: null,
    remotePort: null,
    protocol: 'tcp',
    customDomain: ''
  })
  editingMapping.value = null
}

const onLocalMachineChange = (machineId) => {
  const machine = localMachines.value.find(m => m.id === machineId)
  if (machine) {
    // 可以在这里设置一些默认值
  }
}

const editMapping = (mapping) => {
  editingMapping.value = mapping
  const machine = localMachines.value.find(m => m.ip === mapping.localIp)
  Object.assign(mappingForm, {
    localMachine: machine?.id || '',
    localPort: mapping.localPort,
    remotePort: mapping.remotePort,
    protocol: mapping.protocol,
    customDomain: mapping.customDomain || ''
  })
  showAddDialog.value = true
}

const saveMapping = async () => {
  try {
    await mappingFormRef.value.validate()
    
    const machine = localMachines.value.find(m => m.id === mappingForm.localMachine)
    
    if (editingMapping.value) {
      // 编辑
      Object.assign(editingMapping.value, {
        localAlias: machine.alias || machine.ip,
        localIp: machine.ip,
        localPort: mappingForm.localPort,
        remotePort: mappingForm.remotePort,
        protocol: mappingForm.protocol,
        customDomain: mappingForm.customDomain
      })
      ElMessage.success('编辑成功')
    } else {
      // 添加
      mappingList.value.push({
        id: Date.now(),
        localAlias: machine.alias || machine.ip,
        localIp: machine.ip,
        localPort: mappingForm.localPort,
        remotePort: mappingForm.remotePort,
        remoteIp: '47.98.123.456', // 这里应该从关联的远端机获取
        protocol: mappingForm.protocol,
        customDomain: mappingForm.customDomain,
        status: 'active',
        accessCount: 0,
        createTime: new Date().toLocaleString()
      })
      ElMessage.success('添加成功')
    }
    
    showAddDialog.value = false
    resetForm()
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

const saveAndRestart = async () => {
  await saveMapping()
  
  try {
    await ElMessageBox.confirm('端口映射已保存，是否立即重启FRP服务？', '确认重启', {
      confirmButtonText: '立即重启',
      cancelButtonText: '稍后重启',
      type: 'warning'
    })
    
    loading.value = true
    // 模拟重启FRP
    setTimeout(() => {
      loading.value = false
      ElMessage.success('FRP服务重启成功')
    }, 3000)
  } catch (error) {
    // 用户选择稍后重启
  }
}

const toggleStatus = async (mapping) => {
  const action = mapping.status === 'active' ? '停用' : '启用'
  
  try {
    await ElMessageBox.confirm(`确定要${action}这个端口映射吗？`, '确认操作', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    mapping.status = mapping.status === 'active' ? 'inactive' : 'active'
    ElMessage.success(`${action}成功`)
  } catch (error) {
    // 用户取消操作
  }
}

const deleteMapping = async (mapping) => {
  try {
    await ElMessageBox.confirm('确定要删除这个端口映射吗？', '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const index = mappingList.value.findIndex(item => item.id === mapping.id)
    if (index > -1) {
      mappingList.value.splice(index, 1)
      ElMessage.success('删除成功')
    }
  } catch (error) {
    // 用户取消删除
  }
}

const refreshList = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('列表已刷新')
  }, 1000)
}

onMounted(() => {
  // 初始化数据
})
</script>

<style scoped>
.port-mapping {
  background: #fff;
  padding: 20px;
  border-radius: 4px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-right {
  display: flex;
  align-items: center;
}
</style>