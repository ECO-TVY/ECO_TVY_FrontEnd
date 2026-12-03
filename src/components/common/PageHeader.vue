<template>
  <!-- 화면 제목: (뒤로) + 제목 + 설명 + 오른쪽 동작 -->
  <header class="page-header">
    <v-btn v-if="back" icon="mdi-arrow-left" variant="text" :to="back" :aria-label="backLabel" class="mr-1 ml-n2" />
    <div class="min-w-0 flex-grow-1">
      <h1 class="text-h5 font-weight-bold">{{ title }}</h1>
      <p v-if="description" class="text-body-2 text-medium-emphasis mt-1 mb-0">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="d-flex align-center ga-1 flex-shrink-0">
      <slot name="actions" />
    </div>
  </header>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  /** 뒤로 가기 대상 (라우트 객체). 없으면 버튼을 그리지 않음 */
  back: { type: [Object, String], default: null },
  backLabel: { type: String, default: '뒤로' }
})
</script>

<style scoped>
.page-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
}
.min-w-0 {
  min-width: 0;
}
</style>
