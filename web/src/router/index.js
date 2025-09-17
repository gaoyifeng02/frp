import { createRouter, createWebHistory } from 'vue-router'
import Layout from '@/layout/Layout.vue'

const routes = [
  {
    path: '/',
    component: Layout,
    redirect: '/remote-servers',
    children: [
      {
        path: '/remote-servers',
        name: 'RemoteServers',
        component: () => import('@/views/RemoteServers.vue'),
        meta: { title: '远端机管理' }
      },
      {
        path: '/local-machines',
        name: 'LocalMachines',
        component: () => import('@/views/LocalMachines.vue'),
        meta: { title: '本地机管理' }
      },
      {
        path: '/port-mapping',
        name: 'PortMapping',
        component: () => import('@/views/PortMapping.vue'),
        meta: { title: '端口映射管理' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router