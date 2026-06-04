<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { Search as SearchIcon } from 'lucide-vue-next'
import PageHeader from '@/components/PageHeader.vue'
import SongCard from '@/components/SongCard.vue'
import Pagination from '@/components/Pagination.vue'
import Keyboard from '@/components/Keyboard.vue'
import { useSongStore } from '@/stores/song'
import type { Song } from '@/types'

const songStore = useSongStore()
const searchText = ref('')
const showToast = ref(false)
const toastMessage = ref('')

const searchResults = computed(() => songStore.searchResults)
const searchTotal = computed(() => songStore.searchTotal)
const searchPage = computed(() => songStore.searchPage)
const searchTotalPages = computed(() => songStore.searchTotalPages)
const isLoading = computed(() => songStore.isLoading)

watch(
  searchText,
  (val) => {
    songStore.searchSongs(val, 1)
  },
  { immediate: true }
)

async function handlePageChange(page: number) {
  await songStore.searchSongs(searchText.value, page)
}

function handleInput(char: string) {
  searchText.value += char
}

function handleDelete() {
  searchText.value = searchText.value.slice(0, -1)
}

function handleClear() {
  searchText.value = ''
}

function handleSongAdded(song: Song) {
  toastMessage.value = `已添加「${song.name}」到播放队列`
  showToast.value = true
  setTimeout(() => {
    showToast.value = false
  }, 2000)
}
</script>

<template>
  <div class="flex-1 min-h-0 flex flex-col">
    <PageHeader title="拼音点歌" show-back />

    <div class="flex-1 flex min-h-0 px-8 gap-6">
      <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div class="flex-1 overflow-y-auto pr-4">
          <div v-if="isLoading" class="flex items-center justify-center h-64">
            <div class="text-2xl text-ktv-textMuted">搜索中...</div>
          </div>

          <div v-else-if="!searchText" class="flex items-center justify-center h-64">
            <div class="text-center">
              <SearchIcon :size="80" class="mx-auto text-ktv-textMuted/30 mb-4" />
              <p class="text-2xl text-ktv-textMuted">请输入拼音首字母搜索歌曲</p>
              <p class="text-lg text-ktv-textMuted/60 mt-2">例如：YQ 搜索「夜曲」</p>
            </div>
          </div>

          <div v-else-if="searchResults.length === 0" class="flex items-center justify-center h-64">
            <div class="text-center">
              <p class="text-2xl text-ktv-textMuted">未找到相关歌曲</p>
              <p class="text-lg text-ktv-textMuted/60 mt-2">试试其他关键词吧</p>
            </div>
          </div>

          <div v-else class="space-y-4">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-2xl font-bold text-ktv-text">搜索结果</h3>
              <span class="text-xl text-ktv-textMuted">共 {{ searchTotal }} 首</span>
            </div>
            <SongCard
              v-for="song in searchResults"
              :key="song.id"
              :song="song"
              :show-actions="true"
              size="large"
              @add="handleSongAdded"
            />

            <Pagination
              v-if="searchTotalPages > 1"
              :current-page="searchPage"
              :total-pages="searchTotalPages"
              :total="searchTotal"
              @change="handlePageChange"
            />
          </div>
        </div>
      </div>

      <div class="w-[520px] flex-shrink-0 flex flex-col gap-4">
        <div class="relative">
          <SearchIcon :size="28" class="absolute left-5 top-1/2 -translate-y-1/2 text-ktv-textMuted" />
          <input
            v-model="searchText"
            type="text"
            placeholder="输入拼音首字母搜索..."
            class="w-full h-16 pl-14 pr-5 rounded-2xl bg-ktv-card border-2 border-ktv-border text-xl text-ktv-text placeholder-ktv-textMuted/50 focus:border-ktv-primary focus:shadow-neon-purple outline-none transition-all duration-300"
          />
          <div v-if="searchText" class="absolute right-5 top-1/2 -translate-y-1/2">
            <span class="text-lg text-ktv-primary font-bold">{{ searchText }}</span>
          </div>
        </div>
        <Keyboard @input="handleInput" @delete="handleDelete" @clear="handleClear" />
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
