<template>
  <!-- 로그인·가입·비밀번호 화면 공통 틀: 검은 배경 가운데 구체 + 제목 + 유리 카드 -->
  <div class="auth">
    <div class="auth-inner" :style="{ maxWidth: `${width}px` }">
      <header class="auth-head">
        <DotOrb :size="orbSize" assemble class="mb-4" />
        <h1 class="text-h5 font-weight-bold">{{ title }}</h1>
        <p v-if="subtitle" class="text-body-2 text-medium-emphasis mt-1">{{ subtitle }}</p>
      </header>

      <v-card class="glass pa-6 pa-sm-8">
        <slot />
      </v-card>

      <div v-if="$slots.footer" class="text-center text-body-2 mt-6">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>

<script setup>
import DotOrb from './DotOrb.vue'

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  /** 카드 최대 너비 (회원가입처럼 입력이 많으면 넓게) */
  width: { type: Number, default: 420 },
  orbSize: { type: Number, default: 72 }
})
</script>

<style scoped>
.auth {
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 40px 16px calc(40px + env(safe-area-inset-bottom));
  background: radial-gradient(
      60% 45% at 50% 18%,
      rgba(var(--v-theme-secondary), 0.07),
      transparent 70%
    ),
    rgb(var(--v-theme-background));
}
.auth-inner {
  width: 100%;
}
.auth-head {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: 24px;
}
.auth :deep(a) {
  color: rgb(var(--v-theme-on-surface));
  text-decoration: none;
  border-bottom: 1px solid var(--line-2);
}
.auth :deep(a:hover) {
  border-bottom-color: currentColor;
}
</style>
