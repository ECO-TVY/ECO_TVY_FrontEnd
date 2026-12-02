<template>
  <!-- 우편번호(Daum) 검색 창. 고르면 select 이벤트로 결과를 주고 닫힌다 -->
  <v-dialog v-model="open" max-width="500" :fullscreen="smAndDown">
    <v-card>
      <div class="d-flex align-center px-5 pt-3 pb-2">
        <span class="text-h6">{{ title }}</span>
        <v-spacer />
        <v-btn icon="mdi-close" variant="text" aria-label="닫기" @click="open = false" />
      </div>
      <div ref="el" class="postcode-container" />
    </v-card>
  </v-dialog>
</template>

<script setup>
import { nextTick, ref, watch } from 'vue'
import { useDisplay } from 'vuetify'
import { searchAddress } from '@/utils/address'

const open = defineModel({ type: Boolean, default: false })
defineProps({ title: { type: String, default: '주소 검색' } })
const emit = defineEmits(['select', 'error'])

const { smAndDown } = useDisplay()
const el = ref(null)
let session = 0

// 열릴 때마다 검색 화면을 새로 넣는다 (닫았다 다시 열어도 처음부터)
watch(open, async (isOpen) => {
  if (!isOpen) return
  const mine = ++session
  await nextTick()
  await nextTick() // dialog 내용이 그려진 뒤 embed
  try {
    const picked = await searchAddress(el.value)
    if (mine !== session || !open.value) return // 그 사이 닫혔거나 다시 열림
    open.value = false
    emit('select', picked)
  } catch (e) {
    open.value = false
    emit('error', e.message)
  }
})
</script>

<style scoped>
.postcode-container {
  height: 470px;
}
:deep(.v-dialog--fullscreen) .postcode-container,
.v-dialog--fullscreen .postcode-container {
  height: calc(100dvh - 64px);
}
</style>
