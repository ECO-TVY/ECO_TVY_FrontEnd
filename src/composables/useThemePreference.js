import { computed, ref } from 'vue'
import { useTheme } from 'vuetify'
import { THEME_STORAGE_KEY, readThemePref, resolveTheme } from '@/plugins/vuetify'

/**
 * 화면 테마 설정: 'dark'(기본) | 'light' | 'system'(기기 설정 따름).
 * 브라우저별 편의 설정이라 localStorage에만 저장한다.
 */
const pref = ref(readThemePref())
const media = typeof window !== 'undefined' ? window.matchMedia?.('(prefers-color-scheme: light)') : null
let listening = false

export function useThemePreference() {
  const theme = useTheme()

  const apply = () => {
    theme.global.name.value = resolveTheme(pref.value)
  }

  // 시스템 설정을 따르는 동안 기기 테마가 바뀌면 즉시 반영
  if (media && !listening) {
    listening = true
    media.addEventListener?.('change', () => pref.value === 'system' && apply())
  }

  function setPref(value) {
    pref.value = value
    try {
      localStorage.setItem(THEME_STORAGE_KEY, value)
    } catch {
      // 저장 실패해도 이번 세션에는 적용
    }
    apply()
  }

  const isDark = computed(() => theme.global.current.value.dark)

  return { pref, setPref, isDark }
}
