<script setup lang="ts">
import { computed } from 'vue'
import { Plus, Heart, Trash2, ArrowUpToLine } from 'lucide-vue-next'
import type { Song } from '@/types'
import { usePlaylistStore } from '@/stores/playlist'
import { useFavoriteStore } from '@/stores/favorite'
import { formatDuration } from '@/utils'

const props = defineProps<{
  song: Song
  showRank?: boolean
  rank?: number
  showActions?: boolean
  size?: 'small' | 'large'
}>()

const emit = defineEmits<{
  (e: 'add', song: Song): void
  (e: 'remove', song: Song): void
}>()

const playlistStore = usePlaylistStore()
const favoriteStore = useFavoriteStore()

const isFav = computed(() => favoriteStore.isFavorite(props.song.id))

const cardSize = computed(() => {
  return props.size === 'large' ? 'h-32' : 'h-24'
})

const coverSize = computed(() => {
  return props.size === 'large' ? 'w-28 h-28' : 'w-20 h-20'
})

async function handleAdd() {
  await playlistStore.addSong(props.song)
  emit('add', props.song)
}

function handleToggleFavorite() {
  favoriteStore.toggleFavorite(props.song.id)
}

function handleRemove() {
  emit('remove', props.song)
}

function handleTop() {
  const item = playlistStore.items.find((i) => i.song.id === props.song.id)
  if (item) {
    playlistStore.topSong(item.id)
  }
}

defineExpose({
  handleAdd,
  handleToggleFavorite,
})
</script>

<template>
  <div
    class="flex items-center gap-6 p-4 rounded-2xl bg-ktv-card border border-ktv-border transition-all duration-300 hover:border-ktv-primary hover:shadow-neon-purple cursor-pointer group"
    :class="cardSize"
  >
    <div v-if="showRank" class="text-3xl font-bold w-16 text-center" :class="rank && rank <= 3 ? 'text-ktv-accent' : 'text-ktv-textMuted'">
      {{ rank }}
    </div>

    <div class="relative flex-shrink-0 overflow-hidden rounded-xl" :class="coverSize">
      <img :src="song.cover" :alt="song.name" class="w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>

    <div class="flex-1 min-w-0">
      <h3 class="text-xl font-bold text-ktv-text truncate">{{ song.name }}</h3>
      <p class="text-ktv-textMuted text-lg mt-1 truncate">{{ song.singer }}</p>
      <p class="text-ktv-textMuted/60 text-sm mt-1">{{ formatDuration(song.duration) }}</p>
    </div>

    <div v-if="showActions" class="flex items-center gap-4 flex-shrink-0">
      <button
        class="w-16 h-16 rounded-xl flex items-center justify-center bg-ktv-primary/20 text-ktv-primary hover:bg-ktv-primary hover:text-white transition-all duration-300 active:scale-95"
        @click.stop="handleToggleFavorite"
      >
        <Heart :size="28" :fill="isFav ? 'currentColor' : 'none'" />
      </button>

      <button
        class="w-20 h-16 rounded-xl flex items-center justify-center bg-ktv-primary text-white hover:bg-ktv-primaryLight transition-all duration-300 shadow-neon-purple active:scale-95"
        @click.stop="handleAdd"
      >
        <Plus :size="32" />
      </button>
    </div>

    <div v-else class="flex items-center gap-3 flex-shrink-0">
      <button
        class="w-14 h-14 rounded-xl flex items-center justify-center bg-ktv-border/50 text-ktv-textMuted hover:bg-ktv-accent hover:text-white transition-all duration-300 active:scale-95"
        @click.stop="handleTop"
        title="置顶"
      >
        <ArrowUpToLine :size="24" />
      </button>
      <button
        class="w-14 h-14 rounded-xl flex items-center justify-center bg-ktv-border/50 text-ktv-textMuted hover:bg-red-500 hover:text-white transition-all duration-300 active:scale-95"
        @click.stop="handleRemove"
        title="删除"
      >
        <Trash2 :size="24" />
      </button>
    </div>
  </div>
</template>
