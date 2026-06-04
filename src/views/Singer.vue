<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { Users, User, UserCircle, UsersRound, Flame, Sparkles, Globe, Languages, Music, Clock, Filter, Search as SearchIcon } from 'lucide-vue-next'
import PageHeader from '@/components/PageHeader.vue'
import SongCard from '@/components/SongCard.vue'
import Pagination from '@/components/Pagination.vue'
import Keyboard from '@/components/Keyboard.vue'
import { useSongStore } from '@/stores/song'
import type { SingerGender, Song, CategoryType } from '@/types'
import { SingerGenderLabels, CategoryLabels } from '@/types'

const songStore = useSongStore()
const activeGender = ref<SingerGender>('all')
const selectedSingerId = ref<string | null>(null)
const showToast = ref(false)
const toastMessage = ref('')
const activeFilter = ref<CategoryType | 'all'>('all')
const searchText = ref('')

const genderTabs = [
  { key: 'all' as SingerGender, label: '全部', icon: Users },
  { key: 'male' as SingerGender, label: '男歌手', icon: User },
  { key: 'female' as SingerGender, label: '女歌手', icon: UserCircle },
  { key: 'group' as SingerGender, label: '组合', icon: UsersRound },
]

const filterTabs = [
  { key: 'all' as CategoryType | 'all', label: '全部', icon: Filter },
  { key: 'hot' as CategoryType, label: '热门', icon: Flame },
  { key: 'new' as CategoryType, label: '新歌', icon: Sparkles },
  { key: 'mandarin' as CategoryType, label: '国语', icon: Languages },
  { key: 'cantonese' as CategoryType, label: '粤语', icon: Music },
  { key: 'foreign' as CategoryType, label: '外语', icon: Globe },
  { key: 'old' as CategoryType, label: '老歌', icon: Clock },
]

const singerList = computed(() => songStore.singerList)
const currentSinger = computed(() => songStore.currentSinger)
const singerSongs = computed(() => songStore.singerSongs)
const singerSongsTotal = computed(() => songStore.singerSongsTotal)
const singerSongsPage = computed(() => songStore.singerSongsPage)
const singerSongsTotalPages = computed(() => songStore.singerSongsTotalPages)
const isLoading = computed(() => songStore.isLoading)

const searchResults = computed(() => songStore.searchResults)
const searchTotal = computed(() => songStore.searchTotal)
const searchPage = computed(() => songStore.searchPage)
const searchTotalPages = computed(() => songStore.searchTotalPages)

const isSingerSearchActive = computed(() => !selectedSingerId.value && searchText.value.trim() !== '')

async function switchGender(gender: SingerGender) {
  activeGender.value = gender
  selectedSingerId.value = null
  searchText.value = ''
  await songStore.fetchSingerList(gender)
}

async function selectSinger(singerId: string) {
  selectedSingerId.value = singerId
  activeFilter.value = 'all'
  searchText.value = ''
  await songStore.fetchSingerSongs(singerId)
}

function goBackToList() {
  selectedSingerId.value = null
  songStore.currentSinger = null
  activeFilter.value = 'all'
  searchText.value = ''
}

function switchFilter(filter: CategoryType | 'all') {
  activeFilter.value = filter
  songStore.filterSingerSongs(filter)
}

function handlePageChange(page: number) {
  songStore.setSingerSongsPage(page)
}

function handleSongAdded(song: Song) {
  toastMessage.value = `已添加「${song.name}」到播放队列`
  showToast.value = true
  setTimeout(() => {
    showToast.value = false
  }, 2000)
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
  if (selectedSingerId.value) {
    await songStore.searchSongs(searchText.value, page)
  }
}

onMounted(() => {
  songStore.fetchSingerList('all')
})

watch(searchText, (val) => {
  if (selectedSingerId.value) {
    songStore.searchSongs(val, 1)
  } else {
    songStore.searchSingers(val, 1)
  }
})
</script>

<template>
  <div class="flex-1 min-h-0 flex flex-col">
    <PageHeader :title="selectedSingerId ? currentSinger?.name || '歌手歌曲' : '歌手点歌'" show-back @click:back="goBackToList" />

    <div class="flex-1 flex min-h-0 px-8 gap-6">
      <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div class="flex-1 overflow-y-auto pr-4">
          <div v-if="selectedSingerId && searchText.trim()">
            <div class="flex items-center gap-6 mb-6">
              <button
                class="flex items-center gap-2 px-6 py-3 rounded-xl bg-ktv-card border border-ktv-border text-ktv-text hover:border-ktv-primary hover:text-ktv-primary transition-all duration-300 active:scale-95"
                @click="goBackToList"
              >
                <span class="text-lg">← 返回歌手列表</span>
              </button>

              <div v-if="currentSinger" class="flex items-center gap-4">
                <img :src="currentSinger.avatar" :alt="currentSinger.name" class="w-16 h-16 rounded-xl object-cover" />
                <div>
                  <h3 class="text-2xl font-bold text-ktv-text">{{ currentSinger.name }}</h3>
                  <p class="text-ktv-textMuted text-lg">共 {{ singerSongsTotal }} 首歌曲</p>
                </div>
              </div>
            </div>

            <div v-if="isLoading" class="flex items-center justify-center h-64">
              <div class="text-2xl text-ktv-textMuted">搜索中...</div>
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

          <div v-else-if="isSingerSearchActive">
            <div v-if="singerList.length === 0" class="flex items-center justify-center h-64">
              <div class="text-center">
                <p class="text-2xl text-ktv-textMuted">未找到相关歌手</p>
                <p class="text-lg text-ktv-textMuted/60 mt-2">试试其他关键词吧</p>
              </div>
            </div>

            <div v-else class="grid grid-cols-5 gap-6">
              <div
                v-for="singer in singerList"
                :key="singer.id"
                class="group cursor-pointer"
                @click="selectSinger(singer.id)"
              >
                <div class="relative">
                  <div class="w-full aspect-square rounded-3xl overflow-hidden border-2 border-ktv-border group-hover:border-ktv-primary group-hover:shadow-neon-purple transition-all duration-300">
                    <img :src="singer.avatar" :alt="singer.name" class="w-full h-full object-cover" />
                  </div>
                  <div class="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
                </div>
                <h3 class="text-xl font-bold text-ktv-text text-center mt-4 truncate">{{ singer.name }}</h3>
                <p class="text-ktv-textMuted text-lg text-center">{{ SingerGenderLabels[singer.gender] }}</p>
              </div>
            </div>
          </div>

          <div v-else-if="!selectedSingerId">
            <div class="flex gap-4 mb-6">
              <button
                v-for="tab in genderTabs"
                :key="tab.key"
                class="flex items-center gap-3 px-8 py-4 rounded-2xl text-xl font-bold transition-all duration-300 active:scale-95"
                :class="activeGender === tab.key
                  ? 'bg-ktv-primary text-white shadow-neon-purple'
                  : 'bg-ktv-card border border-ktv-border text-ktv-textMuted hover:border-ktv-primary hover:text-ktv-text'"
                @click="switchGender(tab.key)"
              >
                <component :is="tab.icon" :size="28" />
                {{ tab.label }}
              </button>
            </div>

            <div v-if="isLoading" class="flex items-center justify-center h-64">
              <div class="text-2xl text-ktv-textMuted">加载中...</div>
            </div>

            <div v-else class="grid grid-cols-5 gap-6">
              <div
                v-for="singer in singerList"
                :key="singer.id"
                class="group cursor-pointer"
                @click="selectSinger(singer.id)"
              >
                <div class="relative">
                  <div class="w-full aspect-square rounded-3xl overflow-hidden border-2 border-ktv-border group-hover:border-ktv-primary group-hover:shadow-neon-purple transition-all duration-300">
                    <img :src="singer.avatar" :alt="singer.name" class="w-full h-full object-cover" />
                  </div>
                  <div class="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
                </div>
                <h3 class="text-xl font-bold text-ktv-text text-center mt-4 truncate">{{ singer.name }}</h3>
                <p class="text-ktv-textMuted text-lg text-center">{{ SingerGenderLabels[singer.gender] }}</p>
              </div>
            </div>
          </div>

          <div v-else>
            <div class="flex items-center justify-between mb-6">
              <div class="flex items-center gap-6">
                <button
                  class="flex items-center gap-2 px-6 py-3 rounded-xl bg-ktv-card border border-ktv-border text-ktv-text hover:border-ktv-primary hover:text-ktv-primary transition-all duration-300 active:scale-95"
                  @click="goBackToList"
                >
                  <span class="text-lg">← 返回歌手列表</span>
                </button>

                <div v-if="currentSinger" class="flex items-center gap-4">
                  <img :src="currentSinger.avatar" :alt="currentSinger.name" class="w-16 h-16 rounded-xl object-cover" />
                  <div>
                    <h3 class="text-2xl font-bold text-ktv-text">{{ currentSinger.name }}</h3>
                    <p class="text-ktv-textMuted text-lg">共 {{ singerSongsTotal }} 首歌曲</p>
                  </div>
                </div>
              </div>
            </div>

            <div class="flex gap-3 mb-6 flex-wrap">
              <button
                v-for="tab in filterTabs"
                :key="tab.key"
                class="flex items-center gap-2 px-5 py-2.5 rounded-xl text-lg font-bold transition-all duration-300 active:scale-95"
                :class="activeFilter === tab.key
                  ? 'bg-ktv-primary text-white shadow-neon-purple'
                  : 'bg-ktv-card border border-ktv-border text-ktv-textMuted hover:border-ktv-primary hover:text-ktv-text'"
                @click="switchFilter(tab.key)"
              >
                <component :is="tab.icon" :size="20" />
                {{ tab.label }}
              </button>
            </div>

            <div v-if="isLoading" class="flex items-center justify-center h-64">
              <div class="text-2xl text-ktv-textMuted">加载中...</div>
            </div>

            <div v-else-if="singerSongs.length === 0" class="flex items-center justify-center h-64">
              <p class="text-2xl text-ktv-textMuted">该歌手暂无歌曲</p>
            </div>

            <div v-else class="space-y-4">
              <SongCard
                v-for="(song, index) in singerSongs"
                :key="song.id"
                :song="song"
                :show-rank="true"
                :rank="(singerSongsPage - 1) * 10 + index + 1"
                :show-actions="true"
                size="large"
                @add="handleSongAdded"
              />

              <Pagination
                v-if="singerSongsTotalPages > 1"
                :current-page="singerSongsPage"
                :total-pages="singerSongsTotalPages"
                :total="singerSongsTotal"
                @change="handlePageChange"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="w-[520px] flex-shrink-0 flex flex-col gap-4">
        <div class="relative">
          <SearchIcon :size="28" class="absolute left-5 top-1/2 -translate-y-1/2 text-ktv-textMuted" />
          <input
            v-model="searchText"
            type="text"
            :placeholder="selectedSingerId ? '输入拼音搜索该歌手歌曲...' : '输入拼音/姓名搜索歌手...'"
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
