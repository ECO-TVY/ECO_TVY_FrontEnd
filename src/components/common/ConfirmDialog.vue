<template>
  <!-- 확인 창: 제목 + 설명(text 또는 기본 슬롯) + [취소] [확인]. 확인 중에는 닫히지 않음 -->
  <v-dialog v-model="open" :max-width="maxWidth" :persistent="loading">
    <v-card>
      <v-card-title class="pt-5 px-6">{{ title }}</v-card-title>
      <v-card-text class="px-6 pb-2 text-body-2">
        <slot>{{ text }}</slot>
      </v-card-text>
      <v-card-actions class="px-6 pb-5">
        <v-spacer />
        <v-btn variant="text" :disabled="loading" @click="open = false">{{ cancelText }}</v-btn>
        <v-btn
          :color="danger ? 'error' : 'primary'"
          variant="flat"
          :loading="loading"
          :disabled="confirmDisabled"
          @click="emit('confirm')"
        >
          {{ confirmText }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
const open = defineModel({ type: Boolean, default: false })
defineProps({
  title: { type: String, required: true },
  text: { type: String, default: '' },
  confirmText: { type: String, default: '확인' },
  cancelText: { type: String, default: '취소' },
  /** 삭제·반려처럼 되돌리기 어려운 동작이면 빨간 버튼 */
  danger: Boolean,
  loading: Boolean,
  confirmDisabled: Boolean,
  maxWidth: { type: [Number, String], default: 420 }
})
const emit = defineEmits(['confirm'])
</script>
