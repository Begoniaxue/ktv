<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Users, User, UserCircle, UsersRound } from 'lucide-vue-next'
import PageHeader from '@/components/PageHeader.vue'
import SongCard from '@/components/SongCard.vue'
import { useSongStore } from '@/stores/song'
import type { SingerGender, Song } from '@/types'
import { SingerGenderLabels } from '@/types'

const songStore = useSongStore()
const activeGender = ref<SingerGender>('all')
const selectedSingerId = ref<string | null>(null)
const showToast = ref(false)
const toastMessage = ref('')

const genderTabs = [
  { key: 'all' as SingerGender, label: '全部', icon: Users },
  { key: 'male' as SingerGender, label: '男歌手', icon: User },
  { key: 'female' as SingerGender, label: '女歌手', icon: UserCircle },
  { key: 'group' as SingerGender, label: '组合', icon: UsersRound },
]

const singerList = computed(() => songStore.singerList)
const currentSinger = computed(() => songStore.currentSinger)
const singerSongs = computed(() => songStore.singerSongs)
const isLoading = computed(() => songStore.isLoading)

async function switchGender(gender: SingerGender) {
  activeGender.value = gender
  selectedSingerId.value = null
  await songStore.fetchSingerList(gender)
}

async function selectSinger(singerId: string) {
  selectedSingerId.value = singerId
  await songStore.fetchSingerSongs(singerId)
}

function goBackToList() {
  selectedSingerId.value = null
  songStore.currentSinger = null
}

function handleSongAdded(song: Song) {
  toastMessage.value = `已添加「${song.name}」到播放队列`
  showToast.value = true
  setTimeout(() => {
    showToast.value = false
  }, 2000)
}

onMounted(() => {
  songStore.fetchSingerList('all')
})
</script>

<template>
  <div class="flex-1 min-h-0 flex flex-col">
    <PageHeader :title="selectedSingerId ? currentSinger?.name || '歌手歌曲' : '歌手点歌'" show-back @click:back="goBackToList" />

    <div v-if="!selectedSingerId" class="flex-1 flex flex-col px-8 overflow-hidden">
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

      <div class="flex-1 overflow-y-auto pr-4">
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
    </div>

    <div v-else class="flex-1 flex flex-col px-8 overflow-hidden">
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
            <p class="text-ktv-textMuted text-lg">共 {{ singerSongs.length }} 首歌曲</p>
          </div>
        </div>
      </div>

      <div class="flex-1 overflow-y-auto pr-4">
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
