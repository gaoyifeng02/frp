<template>
  <div class="remote-servers">
    <div class="page-header">
      <el-button type="primary" @click="showAddDialog = true">
        <el-icon><Plus /></el-icon>
        添加远端机
      </el-button>
    </div>

    <el-table :data="serverList" style="width: 100%" v-loading="loading">
      <el-table-column prop="alias" label="别名" width="150" />
      <el-table-column prop="ip" label="IP地址" width="150" />
      <el-table-column prop="port" label="端口" width="100" />
      <el-table-column prop="authType" label="认证方式" width="120" />
      <el-table-column prop="token" label="Token" show-overflow-tooltip />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 'online' ? 'success' : 'danger'">
            {{ row.status === 'online' ? '在线' : '离线' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200">
        <template #default="{ row }">
          <el-button size="small" @click="editServer(row)">编辑</el-button>
          <el-button size="small" type="danger" @click="deleteServer(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加/编辑对话框 -->
    <el-dialog
      :title="editingServer ? '编辑远端机' : '添加远端机'"
      v-model="showAddDialog"
      width="500px"
    >
      <el-form :model="serverForm" :rules="serverRules" ref="serverFormRef" label-width="80px">
        <el-form-item label="别名" prop="alias">
          <el-input v-model="serverForm.alias" placeholder="请输入别名" />
        </el-form-item>
        <el-form-item label="IP地址" prop="ip">
          <el-input v-model="serverForm.ip" placeholder="请输入IP地址" />
        </el-form-item>
        <el-form-item label="端口" prop="port">
          <el-input-number v-model="serverForm.port" :min="1" :max="65535" />
        </el-form-item>
        <el-form-item label="认证方式" prop="authType">
          <el-select v-model="serverForm.authType" placeholder="请选择认证方式">
            <el-option label="Token" value="token" />
          </el-select>
        </el-form-item>
        <el-form-item label="Token" prop="token">
          <el-input v-model="serverForm.token" placeholder="请输入Token" type="password" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="saveServer">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

const loading = ref(false)
const showAddDialog = ref(false)
const editingServer = ref(null)
const serverFormRef = ref()

const serverList = ref([
  {
    id: 1,
    alias: '阿里云服务器',
    ip: '47.98.123.456',
    port: 7000,
    authType: 'token',
    token: 'your-token-here',
    status: 'online'
  }
])

const serverForm = reactive({
  alias: '',
  ip: '',
  port: 7000,
  authType: 'token',
  token: ''
})

const serverRules = {
  alias: [{ required: true, message: '请输入别名', trigger: 'blur' }],
  ip: [{ required: true, message: '请输入IP地址', trigger: 'blur' }],
  port: [{ required: true, message: '请输入端口', trigger: 'blur' }],
  authType: [{ required: true, message: '请选择认证方式', trigger: 'change' }],
  token: [{ required: true, message: '请输入Token', trigger: 'blur' }]
}

const resetForm = () => {
  Object.assign(serverForm, {
    alias: '',
    ip: '',
    port: 7000,
    authType: 'token',
    token: ''
  })
  editingServer.value = null
}

const editServer = (server) => {
  editingServer.value = server
  Object.assign(serverForm, server)
  showAddDialog.value = true
}

const saveServer = async () => {
  try {
    await serverFormRef.value.validate()
    
    if (editingServer.value) {
      // 编辑
      Object.assign(editingServer.value, serverForm)
      ElMessage.success('编辑成功')
    } else {
      // 添加
      serverList.value.push({
        id: Date.now(),
        ...serverForm,
        status: 'offline'
      })
      ElMessage.success('添加成功')
    }
    
    showAddDialog.value = false
    resetForm()
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

const deleteServer = async (server) => {
  try {
    await ElMessageBox.confirm('确定要删除这个远端机吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const index = serverList.value.findIndex(item => item.id === server.id)
    if (index > -1) {
      serverList.value.splice(index, 1)
      ElMessage.success('删除成功')
    }
  } catch (error) {
    // 用户取消删除
  }
}

onMounted(() => {
  // 初始化数据
})
</script>

<style scoped>
.remote-servers {
  background: #fff;
  padding: 20px;
  border-radius: 4px;
}

.page-header {
  margin-bottom: 20px;
}
</style>