<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { Search as SearchIcon } from 'lucide-vue-next'
import PageHeader from '@/components/PageHeader.vue'
import SongCard from '@/components/SongCard.vue'
import Keyboard from '@/components/Keyboard.vue'
import { useSongStore } from '@/stores/song'
import type { Song } from '@/types'

const songStore = useSongStore()
const searchText = ref('')
const showToast = ref(false)
const toastMessage = ref('')

const searchResults = computed(() => songStore.searchResults)
const isLoading = computed(() => songStore.isLoading)

watch(
  searchText,
  (val) => {
    songStore.searchSongs(val)
  },
  { immediate: true }
)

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

    <div class="px-8 mb-6">
      <div class="relative">
        <SearchIcon :size="32" class="absolute left-6 top-1/2 -translate-y-1/2 text-ktv-textMuted" />
        <input
          v-model="searchText"
          type="text"
          placeholder="点击下方键盘输入拼音首字母搜索歌曲..."
          class="w-full h-20 pl-20 pr-8 rounded-2xl bg-ktv-card border-2 border-ktv-border text-2xl text-ktv-text placeholder-ktv-textMuted/50 focus:border-ktv-primary focus:shadow-neon-purple outline-none transition-all duration-300"
        />
        <div v-if="searchText" class="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-3">
          <span class="text-xl text-ktv-primary font-bold">{{ searchText }}</span>
        </div>
      </div>
    </div>

    <div class="flex-1 flex flex-col px-8 overflow-hidden">
      <div class="flex-1 overflow-y-auto pr-4 mb-6">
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
            <span class="text-xl text-ktv-textMuted">共 {{ searchResults.length }} 首</span>
          </div>
          <SongCard
            v-for="song in searchResults"
            :key="song.id"
            :song="song"
            :show-actions="true"
            size="large"
            @add="handleSongAdded"
          />
        </div>
      </div>

      <Keyboard @input="handleInput" @delete="handleDelete" @clear="handleClear" />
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
