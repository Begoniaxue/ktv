<script setup lang="ts">
import { Delete } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'input', char: string): void
  (e: 'clear'): void
  (e: 'delete'): void
}>()

const keyboardRows = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
]

function handleKeyPress(char: string) {
  emit('input', char)
}

function handleDelete() {
  emit('delete')
}

function handleClear() {
  emit('clear')
}
</script>

<template>
  <div class="bg-ktv-card/90 backdrop-blur-md rounded-3xl p-8 border border-ktv-border">
    <div class="flex flex-col gap-4">
      <div
        v-for="(row, rowIndex) in keyboardRows"
        :key="rowIndex"
        class="flex justify-center gap-3"
      >
        <button
          v-for="char in row"
          :key="char"
          class="w-20 h-20 rounded-2xl bg-ktv-bg border-2 border-ktv-border text-2xl font-bold text-ktv-text hover:border-ktv-primary hover:text-ktv-primary hover:shadow-neon-purple transition-all duration-200 active:scale-90 flex items-center justify-center"
          @click="handleKeyPress(char)"
        >
          {{ char }}
        </button>
      </div>

      <div class="flex justify-center gap-4 mt-4">
        <button
          class="w-40 h-20 rounded-2xl bg-ktv-border text-xl font-bold text-ktv-textMuted hover:bg-ktv-accent hover:text-white transition-all duration-200 active:scale-95 flex items-center justify-center gap-2"
          @click="handleClear"
        >
          清空
        </button>

        <div class="flex gap-3">
          <button
            v-for="num in ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']"
            :key="num"
            class="w-16 h-20 rounded-2xl bg-ktv-bg border-2 border-ktv-border text-xl font-bold text-ktv-text hover:border-ktv-cyan hover:text-ktv-cyan hover:shadow-neon-cyan transition-all duration-200 active:scale-90 flex items-center justify-center"
            @click="handleKeyPress(num)"
          >
            {{ num }}
          </button>
        </div>

        <button
          class="w-40 h-20 rounded-2xl bg-ktv-primary text-xl font-bold text-white hover:bg-ktv-primaryLight shadow-neon-purple transition-all duration-200 active:scale-95 flex items-center justify-center gap-2"
          @click="handleDelete"
        >
          <Delete :size="28" />
          删除
        </button>
      </div>
    </div>
  </div>
</template>
