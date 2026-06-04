<script setup lang="ts">
import { useRouter } from 'vue-router'
import {
  Search,
  Users,
  Trophy,
  Flame,
  Heart,
  ListMusic,
  Music2,
} from 'lucide-vue-next'
import { usePlaylistStore } from '@/stores/playlist'

const router = useRouter()
const playlistStore = usePlaylistStore()

const menuItems = [
  {
    key: 'search',
    title: '拼音点歌',
    desc: '简拼搜索，快速找到你想唱的歌',
    icon: Search,
    color: 'from-ktv-primary to-purple-600',
    shadow: 'shadow-neon-purple',
    route: '/search',
  },
  {
    key: 'singer',
    title: '歌手点歌',
    desc: '按歌手分类，浏览歌手全部歌曲',
    icon: Users,
    color: 'from-ktv-accent to-pink-600',
    shadow: 'shadow-neon-pink',
    route: '/singer',
  },
  {
    key: 'rank',
    title: '分类榜单',
    desc: '热门、新歌、国语、粤语、外语、老歌',
    icon: Trophy,
    color: 'from-ktv-cyan to-cyan-600',
    shadow: 'shadow-neon-cyan',
    route: '/rank',
  },
  {
    key: 'hot',
    title: '热门新歌',
    desc: '最新最热的歌曲排行榜',
    icon: Flame,
    color: 'from-orange-500 to-red-500',
    shadow: 'shadow-orange-500/50',
    route: '/rank?tab=hot',
  },
  {
    key: 'favorite',
    title: '我的收藏',
    desc: '收藏喜欢的歌曲，下次快速点唱',
    icon: Heart,
    color: 'from-red-500 to-pink-500',
    shadow: 'shadow-red-500/50',
    route: '/favorite',
  },
  {
    key: 'playlist',
    title: '已点歌单',
    desc: '查看待播歌曲，管理播放队列',
    icon: ListMusic,
    color: 'from-green-500 to-emerald-500',
    shadow: 'shadow-green-500/50',
    route: '/playlist',
  },
]

function navigateTo(route: string) {
  router.push(route)
}
</script>

<template>
  <div class="flex-1 min-h-0 flex flex-col">
    <div class="h-32 flex items-center justify-between px-12">
      <div class="flex items-center gap-4">
        <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-ktv-primary to-ktv-accent flex items-center justify-center shadow-neon-glow">
          <Music2 :size="36" class="text-white" />
        </div>
        <div>
          <h1 class="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-ktv-primary via-ktv-accent to-ktv-cyan">
            KTV 点歌系统
          </h1>
          <p class="text-ktv-textMuted text-lg mt-1">海量歌曲 · 想唱就唱</p>
        </div>
      </div>

      <div
        v-if="playlistStore.waitingCount > 0"
        class="flex items-center gap-3 px-6 py-3 rounded-full bg-ktv-card border border-ktv-primary shadow-neon-purple cursor-pointer hover:scale-105 hover:shadow-neon-glow transition-all duration-300 active:scale-95"
        @click="navigateTo('/playlist')"
      >
        <ListMusic :size="28" class="text-ktv-primary" />
        <span class="text-xl font-bold text-ktv-text">已点 {{ playlistStore.waitingCount }} 首</span>
      </div>
    </div>

    <div class="flex-1 px-12 pb-8">
      <div class="grid grid-cols-3 grid-rows-2 gap-8 h-full">
        <div
          v-for="item in menuItems"
          :key="item.key"
          class="relative group cursor-pointer"
          @click="navigateTo(item.route)"
        >
          <div
            class="absolute inset-0 rounded-3xl bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl"
            :class="[item.color, item.shadow]"
          />
          <div
            class="relative h-full rounded-3xl bg-ktv-card border-2 border-ktv-border overflow-hidden transition-all duration-300 group-hover:border-ktv-primary group-hover:scale-[1.02] flex flex-col"
            :class="{ 'group-hover:shadow-neon-purple': item.key === 'search' }"
          >
            <div
              class="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r"
              :class="item.color"
            />

            <div class="flex-1 flex flex-col items-center justify-center p-8">
              <div
                class="w-32 h-32 rounded-3xl bg-gradient-to-br flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300"
                :class="[item.color, item.shadow]"
              >
                <component :is="item.icon" :size="56" class="text-white" />
              </div>

              <h3 class="text-3xl font-bold text-ktv-text mb-3">{{ item.title }}</h3>
              <p class="text-ktv-textMuted text-xl text-center leading-relaxed">{{ item.desc }}</p>
            </div>

            <div
              class="h-2 w-0 group-hover:w-full bg-gradient-to-r transition-all duration-500"
              :class="item.color"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
