<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Flame, Sparkles, Globe, Languages, Music, Clock, Search as SearchIcon } from 'lucide-vue-next'
import PageHeader from '@/components/PageHeader.vue'
import SongCard from '@/components/SongCard.vue'
import Pagination from '@/components/Pagination.vue'
import Keyboard from '@/components/Keyboard.vue'
import { useSongStore } from '@/stores/song'
import type { CategoryType, Song } from '@/types'
import { CategoryLabels } from '@/types'

const route = useRoute()
const songStore = useSongStore()

const activeCategory = ref<CategoryType>('hot')
const showToast = ref(false)
const toastMessage = ref('')
const searchText = ref('')
const isSearchMode = ref(false)

const categoryTabs = [
  { key: 'hot' as CategoryType, label: '热门', icon: Flame, color: 'text-orange-500' },
  { key: 'new' as CategoryType, label: '新歌', icon: Sparkles, color: 'text-ktv-cyan' },
  { key: 'mandarin' as CategoryType, label: '国语', icon: Languages, color: 'text-ktv-primary' },
  { key: 'cantonese' as CategoryType, label: '粤语', icon: Music, color: 'text-ktv-accent' },
  { key: 'foreign' as CategoryType, label: '外语', icon: Globe, color: 'text-green-500' },
  { key: 'old' as CategoryType, label: '老歌', icon: Clock, color: 'text-yellow-500' },
]

const categorySongs = computed(() => songStore.categorySongs)
const categoryTotal = computed(() => songStore.categoryTotal)
const categoryPage = computed(() => songStore.categoryPage)
const categoryTotalPages = computed(() => songStore.categoryTotalPages)
const isLoading = computed(() => songStore.isLoading)

const searchResults = computed(() => songStore.searchResults)
const searchTotal = computed(() => songStore.searchTotal)
const searchPage = computed(() => songStore.searchPage)
const searchTotalPages = computed(() => songStore.searchTotalPages)

async function switchCategory(category: CategoryType) {
  activeCategory.value = category
  await songStore.fetchCategorySongs(category, 1)
}

async function handlePageChange(page: number) {
  await songStore.fetchCategorySongs(activeCategory.value, page)
}

function handleSongAdded(song: Song) {
  toastMessage.value = `已添加「${song.name}」到播放队列`
  showToast.value = true
  setTimeout(() => {
    showToast.value = false
  }, 2000)
}

function toggleSearchMode() {
  isSearchMode.value = !isSearchMode.value
  if (!isSearchMode.value) {
    searchText.value = ''
    songStore.clearSearch()
  }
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

async function handleSearchPageChange(page: number) {
  await songStore.searchSongs(searchText.value, page)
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

watch(searchText, (val) => {
  if (isSearchMode.value) {
    songStore.searchSongs(val, 1)
  }
})
</script>

<template>
  <div class="flex-1 min-h-0 flex flex-col">
    <PageHeader title="分类榜单" show-back />

    <div class="flex-1 flex min-h-0 px-8 gap-6">
      <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div class="flex-1 overflow-y-auto pr-4">
          <div v-if="isSearchMode">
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
                @change="handleSearchPageChange"
              />
            </div>
          </div>

          <div v-else>
            <div class="flex gap-4 mb-6 flex-wrap">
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
                :rank="(categoryPage - 1) * 10 + index + 1"
                :show-actions="true"
                size="large"
                @add="handleSongAdded"
              />
            </div>

            <Pagination
              v-if="categoryTotalPages > 1"
              :current-page="categoryPage"
              :total-pages="categoryTotalPages"
              :total="categoryTotal"
              @change="handlePageChange"
            />
          </div>
        </div>
      </div>

      <div class="w-[520px] flex-shrink-0 flex flex-col gap-4">
        <button
          class="w-full h-16 rounded-2xl text-xl font-bold transition-all duration-300 active:scale-95 flex items-center justify-center gap-3"
          :class="isSearchMode ? 'bg-ktv-accent text-white shadow-neon-pink' : 'bg-ktv-card border-2 border-ktv-border text-ktv-textMuted hover:border-ktv-primary hover:text-ktv-primary'"
          @click="toggleSearchMode"
        >
          <SearchIcon :size="24" />
          {{ isSearchMode ? '关闭搜索' : '搜索歌曲' }}
        </button>
        <div v-if="isSearchMode" class="relative">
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
