<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  Search,
  Flame,
  ListMusic,
  Plus,
  Heart,
  Trash2,
  ArrowUpToLine,
  Music,
  ChevronLeft,
  SkipForward,
} from 'lucide-vue-next'
import { useSongStore } from '@/stores/song'
import { usePlaylistStore } from '@/stores/playlist'
import { useFavoriteStore } from '@/stores/favorite'
import { usePlayerStore } from '@/stores/player'
import { roomApi } from '@/api/room'
import { formatDuration } from '@/utils'
import type { Song, RoomInfo } from '@/types'

const route = useRoute()
const songStore = useSongStore()
const playlistStore = usePlaylistStore()
const favoriteStore = useFavoriteStore()
const playerStore = usePlayerStore()

const activeTab = ref<'search' | 'hot' | 'playlist'>('hot')
const searchKeyword = ref('')
const roomInfo = ref<RoomInfo | null>(null)
const showToast = ref(false)
const toastMessage = ref('')

const currentSong = computed(() => playerStore.currentSong)
const isPlaying = computed(() => playerStore.isPlaying)
const waitingItems = computed(() => playlistStore.waitingItems)
const waitingCount = computed(() => playlistStore.waitingCount)

const hotSongs = computed(() => songStore.hotSongs)
const hotTotal = computed(() => songStore.hotTotal)
const hotPage = computed(() => songStore.hotPage)
const hotTotalPages = computed(() => songStore.hotTotalPages)

const searchResults = computed(() => songStore.searchResults)
const searchTotal = computed(() => songStore.searchTotal)
const searchPage = computed(() => songStore.searchPage)
const searchTotalPages = computed(() => songStore.searchTotalPages)
const isLoading = computed(() => songStore.isLoading)

function showToastMsg(msg: string) {
  toastMessage.value = msg
  showToast.value = true
  setTimeout(() => {
    showToast.value = false
  }, 2000)
}

async function handleAddSong(song: Song) {
  await playlistStore.addSong(song)
  showToastMsg(`已添加「${song.name}」`)
}

function handleToggleFavorite(songId: string) {
  favoriteStore.toggleFavorite(songId)
}

async function handleRemoveSong(song: Song) {
  const item = playlistStore.items.find((i) => i.song.id === song.id && i.status === 'waiting')
  if (item) {
    await playlistStore.removeSong(item.id)
    showToastMsg(`已删除「${song.name}」`)
  }
}

async function handleTopSong(song: Song) {
  const item = playlistStore.items.find((i) => i.song.id === song.id && i.status === 'waiting')
  if (item) {
    await playlistStore.topSong(item.id)
    showToastMsg(`已置顶「${song.name}」`)
  }
}

async function handleNextSong() {
  await playlistStore.nextSong()
  showToastMsg('已切歌')
}

async function handleSearchPageChange(page: number) {
  await songStore.searchSongs(searchKeyword.value, page)
}

async function handleHotPageChange(page: number) {
  await songStore.fetchHotSongs(page)
}

watch(searchKeyword, (val) => {
  if (val.trim()) {
    songStore.searchSongs(val, 1)
  } else {
    songStore.searchResults = []
  }
})

watch(activeTab, (tab) => {
  if (tab === 'hot' && hotSongs.value.length === 0) {
    songStore.fetchHotSongs(1)
  }
})

onMounted(async () => {
  const roomId = route.query.room as string
  if (roomId) {
    roomInfo.value = { id: roomId, name: `${roomId} 包厢`, floor: 3, capacity: 12, status: 'singing' }
  } else {
    roomInfo.value = await roomApi.getCurrentRoom()
  }
  songStore.fetchHotSongs(1)
  playlistStore.initSocketListeners()
})
</script>

<template>
  <div class="mobile-order bg-ktv-bgDark flex flex-col" style="width: 100%; min-height: 100vh; min-height: 100dvh;">
    <header class="sticky top-0 z-40 bg-ktv-bgDark/95 backdrop-blur-lg border-b border-ktv-border flex-shrink-0">
      <div class="flex items-center justify-between px-5 py-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-ktv-primary to-ktv-cyan flex items-center justify-center">
            <Music :size="20" class="text-white" />
          </div>
          <div>
            <h1 class="text-lg font-bold text-ktv-text">{{ roomInfo?.name || 'KTV 点歌' }}</h1>
            <p class="text-xs text-ktv-textMuted">手机扫码同步点歌、控歌单</p>
          </div>
        </div>
        <div
          v-if="waitingCount > 0"
          class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ktv-primary/20 border border-ktv-primary/30"
        >
          <ListMusic :size="14" class="text-ktv-primary" />
          <span class="text-sm font-bold text-ktv-primary">{{ waitingCount }}首待播</span>
        </div>
      </div>

      <div v-if="currentSong" class="px-5 pb-3">
        <div class="flex items-center gap-3 p-3 rounded-xl bg-ktv-card border border-ktv-border">
          <div class="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
            <img :src="currentSong.cover" :alt="currentSong.name" class="w-full h-full object-cover" />
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-bold text-ktv-text truncate">{{ currentSong.name }}</p>
            <p class="text-xs text-ktv-textMuted truncate">{{ currentSong.singer }}</p>
          </div>
          <span class="px-2 py-1 rounded-md text-xs font-bold" :class="isPlaying ? 'bg-ktv-green/20 text-ktv-green' : 'bg-ktv-border text-ktv-textMuted'">
            {{ isPlaying ? '播放中' : '暂停' }}
          </span>
        </div>
      </div>

      <div class="flex border-b border-ktv-border">
        <button
          v-for="tab in ([
            { key: 'hot', label: '热门', icon: Flame },
            { key: 'search', label: '搜索', icon: Search },
            { key: 'playlist', label: '歌单', icon: ListMusic },
          ] as const)"
          :key="tab.key"
          class="flex-1 flex items-center justify-center gap-1.5 py-3 text-sm font-bold transition-all duration-300 border-b-2"
          :class="activeTab === tab.key
            ? 'text-ktv-primary border-ktv-primary'
            : 'text-ktv-textMuted border-transparent hover:text-ktv-text'"
          @click="activeTab = tab.key"
        >
          <component :is="tab.icon" :size="16" />
          {{ tab.label }}
        </button>
      </div>
    </header>

    <main class="flex-1 overflow-y-auto" style="padding-bottom: env(safe-area-inset-bottom);">
      <div v-if="activeTab === 'hot'" class="p-4 space-y-3">
        <div v-if="isLoading" class="flex items-center justify-center py-20">
          <div class="text-base text-ktv-textMuted">加载中...</div>
        </div>

        <div v-else-if="hotSongs.length === 0" class="flex items-center justify-center py-20">
          <div class="text-center">
            <Flame :size="48" class="mx-auto text-ktv-textMuted/30 mb-3" />
            <p class="text-base text-ktv-textMuted">暂无热门歌曲</p>
          </div>
        </div>

        <div v-else>
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-base font-bold text-ktv-text">热门歌曲</h3>
            <span class="text-sm text-ktv-textMuted">共 {{ hotTotal }} 首</span>
          </div>

          <div
            v-for="(song, index) in hotSongs"
            :key="song.id"
            class="flex items-center gap-3 p-3 rounded-xl bg-ktv-card border border-ktv-border transition-all duration-200 hover:border-ktv-primary"
          >
            <div
              class="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0"
              :class="index < 3 ? 'bg-ktv-accent/20 text-ktv-accent' : 'bg-ktv-border/50 text-ktv-textMuted'"
            >
              {{ index + 1 }}
            </div>

            <div class="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
              <img :src="song.cover" :alt="song.name" class="w-full h-full object-cover" />
            </div>

            <div class="flex-1 min-w-0">
              <h4 class="text-sm font-bold text-ktv-text truncate">{{ song.name }}</h4>
              <p class="text-xs text-ktv-textMuted truncate">{{ song.singer }}</p>
            </div>

            <div class="flex items-center gap-2 flex-shrink-0">
              <button
                class="w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-200 active:scale-90"
                :class="favoriteStore.isFavorite(song.id) ? 'bg-ktv-accent/20 text-ktv-accent' : 'bg-ktv-border/50 text-ktv-textMuted hover:text-ktv-accent'"
                @click.stop="handleToggleFavorite(song.id)"
              >
                <Heart :size="16" :fill="favoriteStore.isFavorite(song.id) ? 'currentColor' : 'none'" />
              </button>
              <button
                class="w-9 h-9 rounded-lg flex items-center justify-center bg-ktv-primary text-white transition-all duration-200 active:scale-90"
                @click.stop="handleAddSong(song)"
              >
                <Plus :size="16" />
              </button>
            </div>
          </div>

          <div v-if="hotTotalPages > 1" class="flex items-center justify-center gap-3 mt-4">
            <button
              v-for="p in hotTotalPages"
              :key="p"
              class="w-9 h-9 rounded-lg text-sm font-bold transition-all duration-200"
              :class="p === hotPage ? 'bg-ktv-primary text-white' : 'bg-ktv-card text-ktv-textMuted border border-ktv-border'"
              @click="handleHotPageChange(p)"
            >
              {{ p }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="activeTab === 'search'" class="p-4 space-y-3">
        <div class="relative">
          <Search :size="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-ktv-textMuted" />
          <input
            v-model="searchKeyword"
            type="text"
            placeholder="输入歌名或拼音首字母..."
            class="w-full h-12 pl-11 pr-4 rounded-xl bg-ktv-card border border-ktv-border text-base text-ktv-text placeholder-ktv-textMuted/50 focus:border-ktv-primary focus:shadow-neon-purple outline-none transition-all duration-300"
          />
        </div>

        <div v-if="!searchKeyword.trim()" class="flex items-center justify-center py-20">
          <div class="text-center">
            <Search :size="48" class="mx-auto text-ktv-textMuted/30 mb-3" />
            <p class="text-base text-ktv-textMuted">输入关键词搜索歌曲</p>
            <p class="text-sm text-ktv-textMuted/60 mt-1">如：YQ 搜索「夜曲」</p>
          </div>
        </div>

        <div v-else-if="isLoading" class="flex items-center justify-center py-20">
          <div class="text-base text-ktv-textMuted">搜索中...</div>
        </div>

        <div v-else-if="searchResults.length === 0" class="flex items-center justify-center py-20">
          <div class="text-center">
            <p class="text-base text-ktv-textMuted">未找到相关歌曲</p>
            <p class="text-sm text-ktv-textMuted/60 mt-1">试试其他关键词</p>
          </div>
        </div>

        <div v-else>
          <div class="flex items-center justify-between mb-2">
            <h3 class="text-base font-bold text-ktv-text">搜索结果</h3>
            <span class="text-sm text-ktv-textMuted">共 {{ searchTotal }} 首</span>
          </div>

          <div
            v-for="song in searchResults"
            :key="song.id"
            class="flex items-center gap-3 p-3 rounded-xl bg-ktv-card border border-ktv-border transition-all duration-200 hover:border-ktv-primary"
          >
            <div class="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
              <img :src="song.cover" :alt="song.name" class="w-full h-full object-cover" />
            </div>

            <div class="flex-1 min-w-0">
              <h4 class="text-sm font-bold text-ktv-text truncate">{{ song.name }}</h4>
              <p class="text-xs text-ktv-textMuted truncate">{{ song.singer }} · {{ formatDuration(song.duration) }}</p>
            </div>

            <div class="flex items-center gap-2 flex-shrink-0">
              <button
                class="w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-200 active:scale-90"
                :class="favoriteStore.isFavorite(song.id) ? 'bg-ktv-accent/20 text-ktv-accent' : 'bg-ktv-border/50 text-ktv-textMuted hover:text-ktv-accent'"
                @click.stop="handleToggleFavorite(song.id)"
              >
                <Heart :size="16" :fill="favoriteStore.isFavorite(song.id) ? 'currentColor' : 'none'" />
              </button>
              <button
                class="w-9 h-9 rounded-lg flex items-center justify-center bg-ktv-primary text-white transition-all duration-200 active:scale-90"
                @click.stop="handleAddSong(song)"
              >
                <Plus :size="16" />
              </button>
            </div>
          </div>

          <div v-if="searchTotalPages > 1" class="flex items-center justify-center gap-3 mt-4">
            <button
              v-for="p in searchTotalPages"
              :key="p"
              class="w-9 h-9 rounded-lg text-sm font-bold transition-all duration-200"
              :class="p === searchPage ? 'bg-ktv-primary text-white' : 'bg-ktv-card text-ktv-textMuted border border-ktv-border'"
              @click="handleSearchPageChange(p)"
            >
              {{ p }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="activeTab === 'playlist'" class="p-4 space-y-3">
        <div v-if="currentSong" class="mb-3">
          <div class="p-4 rounded-xl bg-gradient-to-r from-ktv-primary/20 to-ktv-cyan/20 border border-ktv-primary/30">
            <div class="flex items-center gap-3 mb-3">
              <span class="px-2 py-1 rounded-md bg-ktv-primary text-white text-xs font-bold animate-pulse-glow">
                正在播放
              </span>
              <span class="text-xs text-ktv-textMuted">
                {{ formatDuration(playerStore.currentTime) }} / {{ formatDuration(currentSong.duration) }}
              </span>
            </div>
            <div class="flex items-center gap-3">
              <div class="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0">
                <img :src="currentSong.cover" :alt="currentSong.name" class="w-full h-full object-cover" />
              </div>
              <div class="flex-1 min-w-0">
                <h4 class="text-base font-bold text-ktv-text truncate">{{ currentSong.name }}</h4>
                <p class="text-sm text-ktv-textMuted truncate">{{ currentSong.singer }}</p>
              </div>
              <button
                class="w-10 h-10 rounded-lg flex items-center justify-center bg-ktv-accent/20 text-ktv-accent hover:bg-ktv-accent hover:text-white transition-all duration-200 active:scale-90"
                @click="handleNextSong"
              >
                <SkipForward :size="18" />
              </button>
            </div>
          </div>
        </div>

        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <ListMusic :size="18" class="text-ktv-primary" />
            <h3 class="text-base font-bold text-ktv-text">待播队列</h3>
            <span class="text-sm text-ktv-textMuted">{{ waitingItems.length }} 首</span>
          </div>
        </div>

        <div v-if="waitingItems.length === 0" class="flex items-center justify-center py-20">
          <div class="text-center">
            <ListMusic :size="48" class="mx-auto text-ktv-textMuted/30 mb-3" />
            <p class="text-base text-ktv-textMuted">待播队列为空</p>
            <p class="text-sm text-ktv-textMuted/60 mt-1">去热门或搜索添加歌曲吧</p>
          </div>
        </div>

        <div v-else class="space-y-2">
          <div
            v-for="(item, index) in waitingItems"
            :key="item.id"
            class="flex items-center gap-3 p-3 rounded-xl bg-ktv-card border border-ktv-border transition-all duration-200"
          >
            <div class="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold bg-ktv-border/50 text-ktv-textMuted flex-shrink-0">
              {{ index + 1 }}
            </div>

            <div class="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
              <img :src="item.song.cover" :alt="item.song.name" class="w-full h-full object-cover" />
            </div>

            <div class="flex-1 min-w-0">
              <h4 class="text-sm font-bold text-ktv-text truncate">{{ item.song.name }}</h4>
              <p class="text-xs text-ktv-textMuted truncate">{{ item.song.singer }}</p>
            </div>

            <div class="flex items-center gap-1.5 flex-shrink-0">
              <button
                class="w-8 h-8 rounded-lg flex items-center justify-center bg-ktv-border/50 text-ktv-textMuted hover:bg-ktv-primary hover:text-white transition-all duration-200 active:scale-90"
                @click.stop="handleTopSong(item.song)"
              >
                <ArrowUpToLine :size="14" />
              </button>
              <button
                class="w-8 h-8 rounded-lg flex items-center justify-center bg-ktv-border/50 text-ktv-textMuted hover:bg-red-500 hover:text-white transition-all duration-200 active:scale-90"
                @click.stop="handleRemoveSong(item.song)"
              >
                <Trash2 :size="14" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>

    <Teleport to="body">
      <Transition name="toast-mobile">
        <div
          v-if="showToast"
          class="fixed top-6 left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-xl bg-ktv-primary text-white text-sm font-bold shadow-neon-purple z-[200] whitespace-nowrap"
        >
          {{ toastMessage }}
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.toast-mobile-enter-active,
.toast-mobile-leave-active {
  transition: all 0.3s ease;
}

.toast-mobile-enter-from,
.toast-mobile-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-16px);
}
</style>
