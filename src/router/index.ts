import HomeView from '@/views/HomeView.vue'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/new', name: 'new-post', component: () => import('@/views/NewPostView.vue') },
    {
      path: '/posts/:id',
      name: 'post',
      component: () => import('@/views/PostView.vue'),
      props: true,
    },
  ],
})

export default router
