<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Flame, Sparkles, Globe, Languages, Music, Clock } from 'lucide-vue-next'
import PageHeader from '@/components/PageHeader.vue'
import SongCard from '@/components/SongCard.vue'
import { useSongStore } from '@/stores/song'
import type { CategoryType, Song } from '@/types'
import { CategoryLabels } from '@/types'

const route = useRoute()
const songStore = useSongStore()

const activeCategory = ref<CategoryType>('hot')
const showToast = ref(false)
const toastMessage = ref('')

const categoryTabs = [
  { key: 'hot' as CategoryType, label: '热门', icon: Flame, color: 'text-orange-500' },
  { key: 'new' as CategoryType, label: '新歌', icon: Sparkles, color: 'text-ktv-cyan' },
  { key: 'mandarin' as CategoryType, label: '国语', icon: Languages, color: 'text-ktv-primary' },
  { key: 'cantonese' as CategoryType, label: '粤语', icon: Music, color: 'text-ktv-accent' },
  { key: 'foreign' as CategoryType, label: '外语', icon: Globe, color: 'text-green-500' },
  { key: 'old' as CategoryType, label: '老歌', icon: Clock, color: 'text-yellow-500' },
]

const categorySongs = computed(() => songStore.categorySongs)
const isLoading = computed(() => songStore.isLoading)

async function switchCategory(category: CategoryType) {
  activeCategory.value = category
  await songStore.fetchCategorySongs(category)
}

function handleSongAdded(song: Song) {
  toastMessage.value = `已添加「${song.name}」到播放队列`
  showToast.value = true
  setTimeout(() => {
    showToast.value = false
  }, 2000)
}

onMounted(() => {
  const tab = route.query.tab as CategoryType
  if (tab && ['hot', 'new', 'mandarin', 'cantonese', 'foreign', 'old'].includes(tab)) {
    switchCategory(tab)
  } else {
    switchCategory('hot')
  }
})

watch(
  () => route.query.tab,
  (newTab) => {
    const tab = newTab as CategoryType
    if (tab && ['hot', 'new', 'mandarin', 'cantonese', 'foreign', 'old'].includes(tab)) {
      switchCategory(tab)
    }
  }
)
</script>

<template>
  <div class="flex-1 min-h-0 flex flex-col">
    <PageHeader title="分类榜单" show-back />

    <div class="flex-1 flex flex-col px-8 overflow-hidden">
      <div class="flex gap-4 mb-6">
        <button
          v-for="tab in categoryTabs"
          :key="tab.key"
          class="flex items-center gap-3 px-8 py-4 rounded-2xl text-xl font-bold transition-all duration-300 active:scale-95"
          :class="activeCategory === tab.key
            ? 'bg-ktv-primary text-white shadow-neon-purple'
            : 'bg-ktv-card border border-ktv-border text-ktv-textMuted hover:border-ktv-primary hover:text-ktv-text'"
          @click="switchCategory(tab.key)"
        >
          <component :is="tab.icon" :size="28" :class="activeCategory === tab.key ? 'text-white' : tab.color" />
          {{ tab.label }}
        </button>
      </div>

      <div class="mb-4">
        <h2 class="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-ktv-primary to-ktv-accent">
          {{ CategoryLabels[activeCategory] }}榜
        </h2>
        <p class="text-ktv-textMuted text-lg mt-1">
          共 {{ categorySongs.length }} 首歌曲，按热度排序
        </p>
      </div>

      <div class="flex-1 overflow-y-auto pr-4">
        <div v-if="isLoading" class="flex items-center justify-center h-64">
          <div class="text-2xl text-ktv-textMuted">加载中...</div>
        </div>

        <div v-else-if="categorySongs.length === 0" class="flex items-center justify-center h-64">
          <div class="text-center">
            <Music :size="80" class="mx-auto text-ktv-textMuted/30 mb-4" />
            <p class="text-2xl text-ktv-textMuted">该分类暂无歌曲</p>
          </div>
        </div>

        <div v-else class="space-y-4">
          <SongCard
            v-for="(song, index) in categorySongs"
            :key="song.id"
            :song="song"
            :show-rank="true"
            :rank="index + 1"
            :show-actions="true"
            size="large"
            @add="handleSongAdded"
          />
        </div>
      </div>
    </div>

    <Teleport to="body">
      <Transition name="toast">
        <div
          v-if="showToast"
          class="fixed top-20 left-1/2 -translate-x-1/2 px-8 py-4 rounded-2xl bg-ktv-primary text-white text-xl font-bold shadow-neon-purple z-50"
        >
          {{ toastMessage }}
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-20px);
}
</style>
