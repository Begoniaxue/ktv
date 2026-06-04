<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Heart, Music } from 'lucide-vue-next'
import PageHeader from '@/components/PageHeader.vue'
import SongCard from '@/components/SongCard.vue'
import Pagination from '@/components/Pagination.vue'
import { useFavoriteStore } from '@/stores/favorite'
import type { Song } from '@/types'

const favoriteStore = useFavoriteStore()
const pageSize = 10
const currentPage = ref(1)

const favoriteSongsAll = computed(() => favoriteStore.favoriteSongs)
const favoriteCount = computed(() => favoriteStore.favoriteCount)
const totalPages = computed(() => Math.ceil(favoriteCount.value / pageSize))

const favoriteSongs = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  const end = start + pageSize
  return favoriteSongsAll.value.slice(start, end)
})

const showToast = ref(false)
const toastMessage = ref('')

function handlePageChange(page: number) {
  currentPage.value = page
}

function handleSongAdded(song: Song) {
  toastMessage.value = `已添加「${song.name}」到播放队列`
  showToast.value = true
  setTimeout(() => {
    showToast.value = false
  }, 2000)
}

onMounted(() => {
  currentPage.value = 1
  favoriteStore.loadFavorites()
})
</script>

<template>
  <div class="flex-1 min-h-0 flex flex-col">
    <PageHeader title="我的收藏" show-back />

    <div class="flex-1 flex flex-col px-8 overflow-hidden">
      <div class="flex items-center justify-between mb-6">
        <div class="flex items-center gap-4">
          <Heart :size="40" class="text-ktv-accent" :fill="'currentColor'" />
          <div>
            <h2 class="text-3xl font-bold text-ktv-text">收藏的歌曲</h2>
            <p class="text-xl text-ktv-textMuted mt-1">共 {{ favoriteCount }} 首歌曲</p>
          </div>
        </div>
      </div>

      <div class="flex-1 overflow-y-auto pr-8">
        <div v-if="favoriteSongs.length === 0" class="flex items-center justify-center h-96">
          <div class="text-center">
            <Heart :size="100" class="mx-auto text-ktv-textMuted/20 mb-6" :fill="'currentColor'" />
            <p class="text-3xl text-ktv-textMuted">还没有收藏任何歌曲</p>
            <p class="text-xl text-ktv-textMuted/60 mt-3">点击歌曲旁的心形图标收藏喜欢的歌曲</p>
          </div>
        </div>

        <div v-else class="space-y-4">
          <SongCard
            v-for="(song, index) in favoriteSongs"
            :key="song.id"
            :song="song"
            :show-rank="true"
            :rank="(currentPage - 1) * 10 + index + 1"
            :show-actions="true"
            size="large"
            @add="handleSongAdded"
          />

          <Pagination
            v-if="totalPages > 1"
            :current-page="currentPage"
            :total-pages="totalPages"
            :total="favoriteCount"
            @change="handlePageChange"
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
