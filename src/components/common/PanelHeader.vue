<template>
  <!-- 관리자 패널 머리: 제목 + 설명 + (새로고침) + 오른쪽 동작 -->
  <div class="panel-header">
    <div class="min-w-0 flex-grow-1">
      <div class="text-h6">{{ title }}</div>
      <div v-if="description" class="text-body-2 text-medium-emphasis">{{ description }}</div>
    </div>
    <div class="d-flex align-center flex-wrap ga-2 flex-shrink-0">
      <v-btn
        v-if="refreshable"
        variant="text"
        prepend-icon="mdi-refresh"
        :loading="loading"
        :disabled="refreshDisabled"
        @click="emit('refresh')"
      >
        새로고침
      </v-btn>
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  refreshable: { type: Boolean, default: true },
  loading: Boolean,
  refreshDisabled: Boolean
})
const emit = defineEmits(['refresh'])
</script>

<style scoped>
.panel-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 16px;
  margin-bottom: 16px;
}
.min-w-0 {
  min-width: 0;
}
</style>
