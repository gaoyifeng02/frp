<template>
  <el-container class="layout-container">
    <el-aside width="200px" class="sidebar">
      <div class="logo">
        <h2>FRP Manager</h2>
      </div>
      <el-menu
        :default-active="$route.path"
        class="sidebar-menu"
        router
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
      >
        <el-menu-item index="/remote-servers">
          <el-icon><Setting /></el-icon>
          <span>远端机管理</span>
        </el-menu-item>
        <el-menu-item index="/local-machines">
          <el-icon><Monitor /></el-icon>
          <span>本地机管理</span>
        </el-menu-item>
        <el-menu-item index="/port-mapping">
          <el-icon><Connection /></el-icon>
          <span>端口映射管理</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    
    <el-container>
      <el-header class="header">
        <div class="header-title">
          <h3>{{ $route.meta.title }}</h3>
        </div>
        <div class="header-actions">
          <el-button type="primary" size="small">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </el-header>
      
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { 
  Monitor, 
  Connection, 
  Refresh,
  Setting
} from '@element-plus/icons-vue'
</script>

<style scoped>
.layout-container {
  height: 100vh;
}

.sidebar {
  background-color: #304156;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  border-bottom: 1px solid #434a50;
}

.logo h2 {
  font-size: 18px;
  font-weight: 600;
}

.sidebar-menu {
  border: none;
}

.header {
  background-color: #fff;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.header-title h3 {
  color: #303133;
  font-weight: 500;
}

.main-content {
  background-color: #f5f5f5;
  padding: 20px;
}
</style>