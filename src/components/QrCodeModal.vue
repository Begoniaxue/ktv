<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { X, Smartphone, QrCode, Copy, Check } from 'lucide-vue-next'
import QRCode from 'qrcode'
import { roomApi } from '@/api/room'
import type { RoomInfo } from '@/types'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const roomInfo = ref<RoomInfo | null>(null)
const qrDataUrl = ref('')
const isLoading = ref(true)
const copied = ref(false)

async function generateQrCode() {
  if (!roomInfo.value) return
  isLoading.value = true
  try {
    const url = roomApi.getRoomQrCodeUrl(roomInfo.value.id)
    qrDataUrl.value = await QRCode.toDataURL(url, {
      width: 400,
      margin: 2,
      color: {
        dark: '#7c3aed',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'H',
    })
  } catch (e) {
    console.error('QR code generation failed:', e)
  } finally {
    isLoading.value = false
  }
}

async function fetchRoomInfo() {
  try {
    roomInfo.value = await roomApi.getCurrentRoom()
    await generateQrCode()
  } catch (e) {
    console.error('Failed to get room info:', e)
  }
}

function handleCopyLink() {
  if (!roomInfo.value) return
  const url = roomApi.getRoomQrCodeUrl(roomInfo.value.id)
  navigator.clipboard.writeText(url).then(() => {
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  })
}

watch(() => props.visible, (val) => {
  if (val && !roomInfo.value) {
    fetchRoomInfo()
  }
})

onMounted(() => {
  if (props.visible) {
    fetchRoomInfo()
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="qr-modal">
      <div
        v-if="visible"
        class="fixed inset-0 bg-black/80 flex items-center justify-center z-[100]"
        @click.self="emit('close')"
      >
        <div class="relative bg-ktv-card rounded-3xl border border-ktv-border overflow-hidden w-[520px] shadow-2xl">
          <div class="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-ktv-primary via-ktv-accent to-ktv-cyan" />

          <button
            class="absolute top-6 right-6 w-12 h-12 rounded-xl flex items-center justify-center bg-ktv-border/50 text-ktv-textMuted hover:text-ktv-text hover:bg-ktv-border transition-all duration-300 z-10 active:scale-95"
            @click="emit('close')"
          >
            <X :size="24" />
          </button>

          <div class="p-10">
            <div class="flex items-center gap-4 mb-8">
              <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-ktv-primary to-ktv-cyan flex items-center justify-center shadow-neon-purple">
                <Smartphone :size="32" class="text-white" />
              </div>
              <div>
                <h2 class="text-3xl font-bold text-ktv-text">手机扫码点歌</h2>
                <p class="text-ktv-textMuted text-lg mt-1">手机扫码同步点歌、控歌单</p>
              </div>
            </div>

            <div class="flex flex-col items-center mb-8">
              <div v-if="isLoading" class="w-64 h-64 rounded-2xl bg-ktv-bg flex items-center justify-center">
                <div class="text-xl text-ktv-textMuted">生成二维码中...</div>
              </div>

              <div v-else class="relative p-6 rounded-2xl bg-white shadow-xl">
                <img
                  :src="qrDataUrl"
                  alt="扫码点歌"
                  class="w-64 h-64"
                />
                <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div class="w-16 h-16 rounded-xl bg-ktv-primary flex items-center justify-center shadow-lg">
                    <QrCode :size="32" class="text-white" />
                  </div>
                </div>
              </div>
            </div>

            <div v-if="roomInfo" class="text-center space-y-3">
              <div class="flex items-center justify-center gap-2">
                <span class="px-4 py-1.5 rounded-full bg-ktv-primary/20 text-ktv-primary text-lg font-bold">
                  {{ roomInfo.name }}
                </span>
                <span class="px-3 py-1.5 rounded-full bg-ktv-cyan/20 text-ktv-cyan text-base">
                  {{ roomInfo.floor }}F
                </span>
              </div>

              <p class="text-ktv-textMuted text-lg">
                扫描上方二维码，进入「{{ roomInfo.name }}」点歌
              </p>

              <button
                class="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-lg font-bold transition-all duration-300 active:scale-95"
                :class="copied ? 'bg-ktv-green text-white' : 'bg-ktv-border text-ktv-textMuted hover:text-ktv-text hover:bg-ktv-border/80'"
                @click="handleCopyLink"
              >
                <Check v-if="copied" :size="20" />
                <Copy v-else :size="20" />
                {{ copied ? '已复制链接' : '复制点歌链接' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.qr-modal-enter-active,
.qr-modal-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.qr-modal-enter-from,
.qr-modal-leave-to {
  opacity: 0;
}

.qr-modal-enter-from .relative,
.qr-modal-leave-to .relative {
  transform: scale(0.9);
}
</style>
