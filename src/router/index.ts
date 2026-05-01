import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'QQ9Home',
    component: () => import('@/views/qq9/index.vue'),
    meta: {
      hidden: true,
    },
  },
  {
    path: '/qq9',
    redirect: '/',
    meta: {
      hidden: true,
    },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
