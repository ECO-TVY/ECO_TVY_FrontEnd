<template>
  <!-- 사진 + 못 불러올 때 대체 아이콘. 목록 썸네일(size)과 카드 상단 이미지(height) 둘 다 -->
  <v-img
    :src="src"
    :alt="alt"
    :width="size || undefined"
    :height="size || height || undefined"
    :aspect-ratio="size ? 1 : undefined"
    :cover="!contain"
    :contain="contain"
    :max-height="maxHeight"
    class="photo-thumb"
    :class="{ 'photo-thumb--rounded': size }"
    v-bind="$attrs"
  >
    <template #error>
      <div class="photo-fallback">
        <v-icon :icon="icon" :size="size ? Math.round(size / 2.2) : 40" />
        <span v-if="!size && fallbackText" class="text-caption mt-1">{{ fallbackText }}</span>
      </div>
    </template>
  </v-img>
</template>

<script setup>
defineOptions({ inheritAttrs: false })
defineProps({
  src: { type: String, default: '' },
  alt: { type: String, default: '' },
  /** 정사각 썸네일 한 변(px). 없으면 너비 100% */
  size: { type: Number, default: 0 },
  height: { type: [Number, String], default: undefined },
  maxHeight: { type: [Number, String], default: undefined },
  contain: Boolean,
  icon: { type: String, default: 'mdi-image-off-outline' },
  fallbackText: { type: String, default: '' }
})
</script>

<style scoped>
.photo-thumb {
  background: rgb(var(--v-theme-surface-container));
  flex: none;
}
.photo-thumb--rounded {
  border-radius: 10px;
}
.photo-fallback {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
</style>
