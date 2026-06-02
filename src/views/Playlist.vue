<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Trash2, SkipForward, Music, ArrowUpToLine, ListMusic } from 'lucide-vue-next'
import PageHeader from '@/components/PageHeader.vue'
import AudioWave from '@/components/AudioWave.vue'
import SongCard from '@/components/SongCard.vue'
import { usePlaylistStore } from '@/stores/playlist'
import { usePlayerStore } from '@/stores/player'
import { formatDuration } from '@/utils'
import type { Song } from '@/types'

const playlistStore = usePlaylistStore()
const playerStore = usePlayerStore()

const currentItem = computed(() => playlistStore.currentItem)
const waitingItems = computed(() => playlistStore.waitingItems)
const currentSong = computed(() => playerStore.currentSong)
const isPlaying = computed(() => playerStore.isPlaying)

const showConfirmDialog = ref(false)
const confirmAction = ref<() => void | null>(null)
const confirmMessage = ref('')

function handleRemoveSong(song: Song) {
  const item = playlistStore.items.find((i) => i.song.id === song.id)
  if (item) {
    confirmMessage.value = `确定要删除「${song.name}」吗？`
    confirmAction.value = () => playlistStore.removeSong(item.id)
    showConfirmDialog.value = true
  }
}

function handleNextSong() {
  confirmMessage.value = '确定要切歌吗？'
  confirmAction.value = () => playlistStore.nextSong()
  showConfirmDialog.value = true
}

function handleClearPlaylist() {
  confirmMessage.value = '确定要清空歌单吗？正在播放的歌曲将保留。'
  confirmAction.value = () => playlistStore.clearPlaylist()
  showConfirmDialog.value = true
}

function handleTopSong(song: Song) {
  const item = playlistStore.items.find((i) => i.song.id === song.id)
  if (item) {
    playlistStore.topSong(item.id)
  }
}

function confirm() {
  if (confirmAction.value) {
    confirmAction.value()
  }
  showConfirmDialog.value = false
}

function cancel() {
  showConfirmDialog.value = false
}

onMounted(() => {
  playlistStore.initSocketListeners()
})
</script>

<template>
  <div class="flex-1 min-h-0 flex flex-col">
    <PageHeader title="已点歌单" show-back />

    <div class="flex-1 flex flex-col px-8 overflow-hidden">
      <div v-if="currentSong" class="mb-8">
        <div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-ktv-primary/20 via-ktv-accent/20 to-ktv-cyan/20 border border-ktv-primary p-8">
          <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-ktv-primary via-ktv-accent to-ktv-cyan" />

          <div class="flex items-center gap-8">
            <div class="relative w-48 h-48 rounded-2xl overflow-hidden flex-shrink-0 shadow-neon-purple">
              <img :src="currentSong.cover" :alt="currentSong.name" class="w-full h-full object-cover" />
              <div
                v-if="isPlaying"
                class="absolute inset-0 bg-gradient-to-t from-ktv-primary/60 to-transparent"
              >
                <div class="absolute bottom-4 left-4 right-4 h-16">
                  <AudioWave />
                </div>
              </div>
            </div>

            <div class="flex-1">
              <div class="flex items-center gap-4 mb-4">
                <span class="px-4 py-2 rounded-full bg-ktv-primary text-white text-lg font-bold animate-pulse-glow">
                  正在播放
                </span>
                <span class="text-xl text-ktv-textMuted">
                  {{ formatDuration(playerStore.currentTime) }} / {{ formatDuration(currentSong.duration) }}
                </span>
              </div>

              <h2 class="text-5xl font-bold text-ktv-text mb-3">{{ currentSong.name }}</h2>
              <p class="text-3xl text-ktv-textMuted">{{ currentSong.singer }}</p>
            </div>

            <div class="flex flex-col gap-4">
              <button
                class="flex items-center gap-3 px-8 py-4 rounded-2xl bg-ktv-accent text-white text-xl font-bold hover:bg-pink-500 transition-all duration-300 shadow-neon-pink active:scale-95"
                @click="handleNextSong"
              >
                <SkipForward :size="28" />
                切歌
              </button>
              <button
                class="flex items-center gap-3 px-8 py-4 rounded-2xl bg-ktv-card border border-ktv-border text-ktv-textMuted hover:border-red-500 hover:text-red-500 transition-all duration-300 active:scale-95"
                @click="handleClearPlaylist"
              >
                <Trash2 :size="28" />
                清空歌单
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="mb-8">
        <div class="flex items-center justify-center h-48 rounded-3xl bg-ktv-card border border-ktv-border border-dashed">
          <div class="text-center">
            <Music :size="64" class="mx-auto text-ktv-textMuted/30 mb-4" />
            <p class="text-2xl text-ktv-textMuted">暂无播放歌曲</p>
            <p class="text-lg text-ktv-textMuted/60 mt-2">快去点歌吧</p>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-between mb-4">
        <div class="flex items-center gap-3">
          <ListMusic :size="32" class="text-ktv-primary" />
          <h3 class="text-2xl font-bold text-ktv-text">待播队列</h3>
          <span class="text-xl text-ktv-textMuted">{{ waitingItems.length }} 首</span>
        </div>
      </div>

      <div class="flex-1 overflow-y-auto pr-4">
        <div v-if="waitingItems.length === 0" class="flex items-center justify-center h-48">
          <div class="text-center">
            <p class="text-2xl text-ktv-textMuted">待播队列为空</p>
            <p class="text-lg text-ktv-textMuted/60 mt-2">点击歌曲加入播放队列</p>
          </div>
        </div>

        <div v-else class="space-y-4">
          <div
            v-for="(item, index) in waitingItems"
            :key="item.id"
            class="flex items-center gap-6 p-4 rounded-2xl bg-ktv-card border border-ktv-border transition-all duration-300 hover:border-ktv-primary group"
          >
            <div class="text-3xl font-bold text-ktv-textMuted w-16 text-center">{{ index + 1 }}</div>

            <div class="relative w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
              <img :src="item.song.cover" :alt="item.song.name" class="w-full h-full object-cover" />
            </div>

            <div class="flex-1 min-w-0">
              <h4 class="text-2xl font-bold text-ktv-text truncate">{{ item.song.name }}</h4>
              <p class="text-xl text-ktv-textMuted mt-1 truncate">{{ item.song.singer }}</p>
              <p class="text-ktv-textMuted/60 text-base mt-1">{{ formatDuration(item.song.duration) }}</p>
            </div>

            <div class="flex items-center gap-3">
              <button
                class="w-16 h-16 rounded-xl flex items-center justify-center bg-ktv-border/50 text-ktv-textMuted hover:bg-ktv-primary hover:text-white transition-all duration-300 active:scale-95"
                @click="handleTopSong(item.song)"
                title="置顶"
              >
                <ArrowUpToLine :size="28" />
              </button>
              <button
                class="w-16 h-16 rounded-xl flex items-center justify-center bg-ktv-border/50 text-ktv-textMuted hover:bg-red-500 hover:text-white transition-all duration-300 active:scale-95"
                @click="handleRemoveSong(item.song)"
                title="删除"
              >
                <Trash2 :size="28" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="showConfirmDialog"
          class="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
          @click.self="cancel"
        >
          <div class="bg-ktv-card rounded-3xl p-8 border border-ktv-border min-w-[500px]">
            <h3 class="text-3xl font-bold text-ktv-text mb-4">确认操作</h3>
            <p class="text-xl text-ktv-textMuted mb-8">{{ confirmMessage }}</p>
            <div class="flex gap-4 justify-end">
              <button
                class="px-8 py-3 rounded-xl bg-ktv-border text-xl font-bold text-ktv-text hover:bg-ktv-border/80 transition-all duration-300 active:scale-95"
                @click="cancel"
              >
                取消
              </button>
              <button
                class="px-8 py-3 rounded-xl bg-ktv-primary text-xl font-bold text-white hover:bg-ktv-primaryLight transition-all duration-300 shadow-neon-purple active:scale-95"
                @click="confirm"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: all 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
