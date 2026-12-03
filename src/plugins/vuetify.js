// Styles
import 'vuetify/styles'

// Vuetify
import { h } from 'vue'
import { createVuetify } from 'vuetify'
import { en, ko } from 'vuetify/locale'
import { aliases, mdi as mdiSvg } from 'vuetify/iconsets/mdi-svg'
import iconPaths from './icons.generated'

/**
 * 아이콘: 화면 코드는 icon="mdi-recycle"처럼 이름으로 쓰고, 실제로는 SVG로 그린다.
 * icons.generated.js는 build/mdiIcons.js(Vite 플러그인)가 코드에 쓰인 아이콘만 모아 만든다.
 */
const mdiByName = {
  component: (props) => {
    const path = iconPaths[props.icon]
    if (!path && import.meta.env.DEV) console.warn(`[icons] 등록되지 않은 아이콘: ${props.icon}`)
    return h(mdiSvg.component, { ...props, icon: path ?? '' })
  }
}

/**
 * 디자인 토큰 — 검은 배경 미니멀 (FRIDAY 디자인 언어).
 *
 * - primary = 잉크색. 주요 버튼은 "흰 바탕 + 검은 글자"(라이트는 반대)로 단색, 색은 의미가 있을 때만 쓴다.
 * - secondary = ECO 초록 (브랜드 구체·차트·레벨 진행). success/info/warning/error = 상태색.
 * - *-container = 상태 배너 배경, on-*-container = 그 위 글자 (대비 7:1 이상).
 * - CSS에서는 rgb(var(--v-theme-<이름>))로 참조. 팔레트 이름(green-darken-2 등)은 쓰지 않는다.
 *
 * 대비 (WCAG AA 4.5:1): 다크 보조 글자(medium emphasis) ≈ 5.6:1, 라이트 ≈ 6.1:1.
 */
const dark = {
  dark: true,
  colors: {
    background: '#0A0A0B',
    surface: '#141416',
    'surface-bright': '#1B1B1E',
    'surface-variant': '#232327',
    'on-surface-variant': '#A1A1A6',
    'surface-container': '#1B1B1E',
    'surface-container-high': '#232327',
    primary: '#EDEDEE',
    'on-primary': '#0A0A0B',
    secondary: '#7EE0B5',
    'on-secondary': '#062418',
    success: '#7EE0B5',
    info: '#9EC5FF',
    warning: '#F0B45B',
    error: '#FF6B6B',
    'primary-container': '#232327',
    'on-primary-container': '#EDEDEE',
    'success-container': '#10241B',
    'on-success-container': '#B5F0D5',
    'info-container': '#111D2E',
    'on-info-container': '#CFE2FF',
    'warning-container': '#2A2012',
    'on-warning-container': '#F7D59F',
    'error-container': '#2C1515',
    'on-error-container': '#FFB8B8',
    'chart-1': '#7EE0B5',
    // 쓰레기 종류별 색 (constants/wasteTypes.js의 color). 배경 대비 6:1 이상
    'waste-plastic': '#8AB8FF',
    'waste-can': '#FF9A8A',
    'waste-paper': '#E8CD7A',
    'waste-food': '#B9DB6A',
    'waste-general': '#A1A1A8',
    'waste-glass': '#6FD6D0',
    'waste-battery': '#C4A2FF',
    'waste-light-bulb': '#F49AD2'
  },
  variables: {
    'border-color': '#FFFFFF',
    'border-opacity': 0.12,
    'high-emphasis-opacity': 0.93,
    'medium-emphasis-opacity': 0.62,
    'disabled-opacity': 0.38,
    'hover-opacity': 0.06,
    'focus-opacity': 0.1
  }
}

const light = {
  dark: false,
  colors: {
    background: '#F6F6F7',
    surface: '#FFFFFF',
    'surface-bright': '#FFFFFF',
    'surface-variant': '#ECECEF',
    'on-surface-variant': '#55555B',
    'surface-container': '#F0F0F2',
    'surface-container-high': '#E7E7EA',
    primary: '#111113',
    'on-primary': '#FFFFFF',
    secondary: '#12875A',
    'on-secondary': '#FFFFFF',
    success: '#11744E',
    info: '#1D5FC4',
    warning: '#9A5600',
    error: '#C62828',
    'primary-container': '#ECECEF',
    'on-primary-container': '#111113',
    'success-container': '#E4F5EC',
    'on-success-container': '#0B5A3C',
    'info-container': '#E7EFFD',
    'on-info-container': '#123F8C',
    'warning-container': '#FFF2DF',
    'on-warning-container': '#764100',
    'error-container': '#FDECEC',
    'on-error-container': '#8E1B1B',
    'chart-1': '#1F9D6B',
    // 쓰레기 종류별 색. 밝은 배경 대비 4.5:1 이상 (햇빛 아래에서도 구분되도록)
    'waste-plastic': '#2563C9',
    'waste-can': '#B23A27',
    'waste-paper': '#7D5B06',
    'waste-food': '#46700C',
    'waste-general': '#66666E',
    'waste-glass': '#0A7069',
    'waste-battery': '#6E45C9',
    'waste-light-bulb': '#B0307F'
  },
  variables: {
    'border-color': '#000000',
    'border-opacity': 0.1,
    'high-emphasis-opacity': 0.9,
    'medium-emphasis-opacity': 0.64,
    'disabled-opacity': 0.38,
    'hover-opacity': 0.04,
    'focus-opacity': 0.08
  }
}

export const THEME_STORAGE_KEY = 'ecotvy.theme' // 'light' | 'dark' | 'system'(기본)

/**
 * 저장된 설정이 없으면 기기 설정을 따른다.
 * 분리수거장(밖, 낮)에서 쓰는 일이 많아 밝은 화면을 쓰는 사람에게 갑자기 검은 화면을 띄우지 않는다.
 */
export function readThemePref() {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY)
    return v === 'light' || v === 'dark' ? v : 'system'
  } catch {
    return 'system' // storage 차단 환경
  }
}

/** 'system'은 기기가 다크 모드일 때만 어둡게, 그 밖(라이트·설정 없음)은 밝게 */
export function resolveTheme(pref) {
  if (pref === 'system') return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  return pref
}

export default createVuetify({
  // 데이터 테이블·페이지네이션 등 컴포넌트 기본 문구를 한국어로
  locale: {
    locale: 'ko',
    fallback: 'en',
    messages: { ko, en }
  },
  theme: {
    defaultTheme: resolveTheme(readThemePref()),
    themes: { light, dark }
  },
  icons: {
    defaultSet: 'mdi',
    aliases, // 컴포넌트 내부 아이콘($close 등)은 'svg:' 경로로 지정돼 있음
    sets: { mdi: mdiByName, svg: mdiSvg }
  },
  // 화면마다 반복하던 속성을 기본값으로 — 그림자 대신 얇은 선, 단색 버튼
  defaults: {
    VCard: { flat: true, border: true },
    VBtn: { class: 'text-none', rounded: 'lg', variant: 'flat' },
    VTextField: { color: 'primary', variant: 'outlined', rounded: 'lg' },
    VTextarea: { color: 'primary', variant: 'outlined', rounded: 'lg' },
    VSelect: { color: 'primary', variant: 'outlined', rounded: 'lg' },
    VCheckbox: { color: 'primary' },
    VCheckboxBtn: { color: 'primary' },
    VSwitch: { color: 'secondary' },
    VTabs: { color: 'primary' },
    VChip: { variant: 'outlined' },
    VAlert: { variant: 'tonal', rounded: 'lg' },
    VList: { bgColor: 'transparent' },
    VProgressLinear: { color: 'secondary' },
    VProgressCircular: { color: 'secondary' },
    VSnackbar: { rounded: 'lg' },
    VSkeletonLoader: { color: 'transparent' }
  }
})
