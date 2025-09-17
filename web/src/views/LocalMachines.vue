<template>
  <div class="local-machines">
    <div class="page-header">
      <el-button type="success" @click="refreshMachines">
        <el-icon><Refresh /></el-icon>
        刷新机器列表
      </el-button>
    </div>

    <el-table :data="machineList" style="width: 100%" v-loading="loading">
      <el-table-column prop="alias" label="别名" width="150">
        <template #default="{ row }">
          <span v-if="!row.editing">{{ row.alias || '未设置' }}</span>
          <el-input v-else v-model="row.tempAlias" size="small" />
        </template>
      </el-table-column>
      <el-table-column prop="ip" label="本机IP" width="150" />
      <el-table-column prop="remoteServer" label="关联远端机" width="200">
        <template #default="{ row }">
          <span v-if="!row.editing">{{ row.remoteServer || '未关联' }}</span>
          <el-select v-else v-model="row.tempRemoteServer" size="small" placeholder="选择远端机">
            <el-option
              v-for="server in remoteServers"
              :key="server.id"
              :label="server.alias"
              :value="server.alias"
            />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="在线状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 'online' ? 'success' : 'danger'">
            {{ row.status === 'online' ? '在线' : '离线' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="frpcStatus" label="FRPC状态" width="120">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.frpcStatus)">
            {{ getStatusText(row.frpcStatus) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="lastSeen" label="最后在线" width="180" />
      <el-table-column label="操作" width="300">
        <template #default="{ row }">
          <template v-if="!row.editing">
            <el-button size="small" @click="editMachine(row)">编辑</el-button>
            <el-button size="small" type="info" @click="viewLogs(row)">查看日志</el-button>
            <el-dropdown @command="handleFrpcAction">
              <el-button size="small" type="primary">
                FRPC操作<el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item :command="{action: 'start', machine: row}" :disabled="row.frpcStatus === 'running'">
                    启动FRPC
                  </el-dropdown-item>
                  <el-dropdown-item :command="{action: 'stop', machine: row}" :disabled="row.frpcStatus === 'stopped'">
                    停止FRPC
                  </el-dropdown-item>
                  <el-dropdown-item :command="{action: 'restart', machine: row}">
                    重启FRPC
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
          <template v-else>
            <el-button size="small" type="success" @click="saveMachine(row)">保存</el-button>
            <el-button size="small" @click="cancelEdit(row)">取消</el-button>
          </template>
        </template>
      </el-table-column>
    </el-table>

    <!-- 日志查看对话框 -->
    <el-dialog title="FRPC日志" v-model="showLogDialog" width="80%">
      <div class="log-container">
        <div class="log-header">
          <el-button size="small" @click="refreshLogs">刷新日志</el-button>
          <el-button size="small" @click="clearLogs">清空显示</el-button>
        </div>
        <el-scrollbar height="400px">
          <pre class="log-content">{{ logContent }}</pre>
        </el-scrollbar>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, ArrowDown } from '@element-plus/icons-vue'

const loading = ref(false)
const showLogDialog = ref(false)
const logContent = ref('')
const currentMachine = ref(null)

const machineList = ref([
  {
    id: 1,
    alias: '开发机器1',
    ip: '192.168.1.100',
    remoteServer: '阿里云服务器',
    status: 'online',
    frpcStatus: 'running',
    lastSeen: '2024-01-15 14:30:25',
    editing: false,
    tempAlias: '',
    tempRemoteServer: ''
  },
  {
    id: 2,
    alias: '',
    ip: '192.168.1.101',
    remoteServer: '',
    status: 'offline',
    frpcStatus: 'stopped',
    lastSeen: '2024-01-15 12:15:10',
    editing: false,
    tempAlias: '',
    tempRemoteServer: ''
  }
])

const remoteServers = ref([
  { id: 1, alias: '阿里云服务器' },
  { id: 2, alias: '腾讯云服务器' }
])

const getStatusType = (status) => {
  switch (status) {
    case 'running': return 'success'
    case 'stopped': return 'danger'
    case 'error': return 'warning'
    default: return 'info'
  }
}

const getStatusText = (status) => {
  switch (status) {
    case 'running': return '运行中'
    case 'stopped': return '已停止'
    case 'error': return '错误'
    default: return '未知'
  }
}

const refreshMachines = () => {
  loading.value = true
  // 模拟API调用
  setTimeout(() => {
    loading.value = false
    ElMessage.success('机器列表已刷新')
  }, 1000)
}

const editMachine = (machine) => {
  machine.editing = true
  machine.tempAlias = machine.alias
  machine.tempRemoteServer = machine.remoteServer
}

const saveMachine = (machine) => {
  machine.alias = machine.tempAlias
  machine.remoteServer = machine.tempRemoteServer
  machine.editing = false
  ElMessage.success('保存成功')
}

const cancelEdit = (machine) => {
  machine.editing = false
  machine.tempAlias = ''
  machine.tempRemoteServer = ''
}

const viewLogs = (machine) => {
  currentMachine.value = machine
  logContent.value = `[2024-01-15 14:30:25] FRPC启动成功\n[2024-01-15 14:30:26] 连接到远程服务器 ${machine.remoteServer}\n[2024-01-15 14:30:27] 端口映射建立成功\n[2024-01-15 14:30:28] 服务运行正常`
  showLogDialog.value = true
}

const refreshLogs = () => {
  logContent.value += `\n[${new Date().toLocaleString()}] 日志已刷新`
}

const clearLogs = () => {
  logContent.value = ''
}

const handleFrpcAction = async ({ action, machine }) => {
  try {
    await ElMessageBox.confirm(`确定要${action === 'start' ? '启动' : action === 'stop' ? '停止' : '重启'}FRPC吗？`, '确认操作', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // 模拟API调用
    loading.value = true
    setTimeout(() => {
      if (action === 'start') {
        machine.frpcStatus = 'running'
      } else if (action === 'stop') {
        machine.frpcStatus = 'stopped'
      } else if (action === 'restart') {
        machine.frpcStatus = 'running'
      }
      loading.value = false
      ElMessage.success(`FRPC${action === 'start' ? '启动' : action === 'stop' ? '停止' : '重启'}成功`)
    }, 2000)
  } catch (error) {
    // 用户取消操作
  }
}

onMounted(() => {
  refreshMachines()
})
</script>

<style scoped>
.local-machines {
  background: #fff;
  padding: 20px;
  border-radius: 4px;
}

.page-header {
  margin-bottom: 20px;
}

.log-container {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
}

.log-header {
  padding: 10px;
  background-color: #f5f7fa;
  border-bottom: 1px solid #dcdfe6;
}

.log-content {
  padding: 15px;
  margin: 0;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  line-height: 1.5;
  color: #333;
  background-color: #fafafa;
  white-space: pre-wrap;
  word-wrap: break-word;
}
</style>