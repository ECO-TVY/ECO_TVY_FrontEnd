<template>
  <!-- 쓰레기 종류 아이콘: 종류 색을 옅게 깐 원 + 같은 색 아이콘. 이름은 옆에 글자로 따로 보여준다 (색에만 의존하지 않음) -->
  <span
    class="waste-icon"
    :style="{ '--waste': `var(--v-theme-${meta.color})`, width: `${size}px`, height: `${size}px` }"
    aria-hidden="true"
  >
    <v-icon :icon="meta.icon" :size="Math.round(size * 0.56)" />
  </span>
</template>

<script setup>
import { computed } from 'vue'
import { wasteTypeOf } from '@/constants/wasteTypes'

const props = defineProps({
  /** 백엔드 WasteType 값 (예: 'PLASTIC') */
  type: { type: String, default: '' },
  size: { type: Number, default: 40 }
})

const meta = computed(() => wasteTypeOf(props.type))
</script>

<style scoped>
.waste-icon {
  display: inline-grid;
  place-items: center;
  flex: none;
  border-radius: 50%;
  color: rgb(var(--waste));
  background: rgba(var(--waste), 0.14);
  box-shadow: inset 0 0 0 1px rgba(var(--waste), 0.28);
}
</style>
