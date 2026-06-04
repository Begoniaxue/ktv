<script setup lang="ts">
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

interface Props {
  currentPage: number
  totalPages: number
  total: number
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'change', page: number): void
}>()

const displayPages = computed(() => {
  const pages: (number | string)[] = []
  const { currentPage, totalPages } = props

  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i)
    }
  } else {
    if (currentPage <= 4) {
      for (let i = 1; i <= 5; i++) {
        pages.push(i)
      }
      pages.push('...')
      pages.push(totalPages)
    } else if (currentPage >= totalPages - 3) {
      pages.push(1)
      pages.push('...')
      for (let i = totalPages - 4; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      pages.push(1)
      pages.push('...')
      for (let i = currentPage - 1; i <= currentPage + 1; i++) {
        pages.push(i)
      }
      pages.push('...')
      pages.push(totalPages)
    }
  }
  return pages
})

function goToPage(page: number) {
  if (page >= 1 && page <= props.totalPages && page !== props.currentPage) {
    emit('change', page)
  }
}

function prevPage() {
  if (props.currentPage > 1) {
    emit('change', props.currentPage - 1)
  }
}

function nextPage() {
  if (props.currentPage < props.totalPages) {
    emit('change', props.currentPage + 1)
  }
}
</script>

<template>
  <div class="flex items-center justify-center gap-4 py-6">
    <button
      class="flex items-center justify-center w-12 h-12 rounded-xl bg-ktv-card border border-ktv-border text-ktv-textMuted hover:border-ktv-primary hover:text-ktv-primary transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
      :disabled="currentPage === 1"
      @click="prevPage"
    >
      <ChevronLeft :size="24" />
    </button>

    <template v-for="(page, index) in displayPages" :key="index">
      <button
        v-if="page !== '...'"
        class="flex items-center justify-center w-12 h-12 rounded-xl text-xl font-bold transition-all duration-300 active:scale-95"
        :class="currentPage === page
          ? 'bg-ktv-primary text-white shadow-neon-purple'
          : 'bg-ktv-card border border-ktv-border text-ktv-textMuted hover:border-ktv-primary hover:text-ktv-text'"
        @click="goToPage(page as number)"
      >
        {{ page }}
      </button>
      <span v-else class="text-ktv-textMuted text-xl font-bold px-2">...</span>
    </template>

    <button
      class="flex items-center justify-center w-12 h-12 rounded-xl bg-ktv-card border border-ktv-border text-ktv-textMuted hover:border-ktv-primary hover:text-ktv-primary transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
      :disabled="currentPage === totalPages"
      @click="nextPage"
    >
      <ChevronRight :size="24" />
    </button>

    <span class="text-xl text-ktv-textMuted ml-4">共 {{ total }} 首</span>
  </div>
</template>
