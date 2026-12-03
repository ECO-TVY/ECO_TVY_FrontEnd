<template>
  <!-- 숫자 하나가 요점인 타일 (관리자 지표, 레벨·분류 횟수) -->
  <div class="stat-tile" :class="{ 'stat-tile--flat': flat }">
    <div class="d-flex align-center text-body-2 text-medium-emphasis mb-1">
      <v-icon v-if="icon" :icon="icon" size="16" class="mr-1" />
      {{ label }}
    </div>
    <v-skeleton-loader v-if="loading" type="heading" class="mt-1" />
    <div v-else class="stat-value tabular-nums">
      {{ value }}<span v-if="unit" class="stat-unit">{{ unit }}</span>
    </div>
    <slot />
  </div>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], default: '-' },
  unit: { type: String, default: '' },
  icon: { type: String, default: '' },
  loading: Boolean,
  /** 카드 안에 놓을 때: 테두리 대신 옅은 면 */
  flat: Boolean
})
</script>

<style scoped>
.stat-tile {
  height: 100%;
  padding: 16px 18px;
  border-radius: var(--radius-card);
  border: 1px solid var(--line-2);
  background: rgb(var(--v-theme-surface));
}
.stat-tile--flat {
  border-color: transparent;
  background: rgb(var(--v-theme-surface-container));
  border-radius: 12px;
  padding: 12px 16px;
}
.stat-value {
  font-size: 1.875rem;
  line-height: 1.2;
  font-weight: 600;
  letter-spacing: -0.02em;
  word-break: break-all;
}
.stat-unit {
  font-size: 0.9375rem;
  font-weight: 500;
  margin-left: 3px;
  opacity: 0.7;
}
</style>
