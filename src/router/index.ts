import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/views/Home.vue'
import Search from '@/views/Search.vue'
import Singer from '@/views/Singer.vue'
import Rank from '@/views/Rank.vue'
import Playlist from '@/views/Playlist.vue'
import Favorite from '@/views/Favorite.vue'
import MobileOrder from '@/views/MobileOrder.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: Home,
  },
  {
    path: '/search',
    name: 'search',
    component: Search,
  },
  {
    path: '/singer',
    name: 'singer',
    component: Singer,
  },
  {
    path: '/rank',
    name: 'rank',
    component: Rank,
  },
  {
    path: '/playlist',
    name: 'playlist',
    component: Playlist,
  },
  {
    path: '/favorite',
    name: 'favorite',
    component: Favorite,
  },
  {
    path: '/mobile',
    name: 'mobile',
    component: MobileOrder,
    meta: { isMobile: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
