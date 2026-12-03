<template>
  <!-- 점으로 이루어진 구체. 브랜드 표시와 "분석 중" 상태에 쓴다 (장식용, 스크린리더에는 숨김) -->
  <canvas ref="canvas" class="dot-orb" :style="{ width: `${size}px`, height: `${size}px` }" aria-hidden="true" />
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useTheme } from 'vuetify'

const props = defineProps({
  size: { type: Number, default: 48 },
  /** idle: 천천히 회전 · busy: 빠르게 출렁임 · success / error: 차분해지며 색이 바뀜 */
  state: { type: String, default: 'idle' },
  /** 점 개수 (작은 크기는 적게) */
  points: { type: Number, default: 0 },
  /** 처음 나타날 때 흩어진 점이 모여 구체가 됨 */
  assemble: Boolean,
  /** 색 테마 토큰 (예: 'waste-plastic'). 주면 state의 색보다 우선 */
  color: { type: String, default: '' },
  /** 1 = 꽉 찬 구체, 낮을수록 점이 흩어진 채로 남음 (AI가 확신하지 못한 결과 등) */
  cohesion: { type: Number, default: 1 }
})

// 상태별 색(테마 토큰 이름)과 움직임
const STATES = {
  idle: { token: 'secondary', amp: 0.035, speed: 0.0028 },
  busy: { token: 'secondary', amp: 0.08, speed: 0.012 },
  success: { token: 'success', amp: 0.05, speed: 0.004 },
  error: { token: 'error', amp: 0.1, speed: 0.004 }
}

const canvas = ref(null)
const theme = useTheme()

let raf = 0
let visible = true
let observer = null
let sphere = null
let scatter = null
let rot = 0
let amp = STATES.idle.amp
let speed = STATES.idle.speed
let rgb = [126, 224, 181]
let targetRgb = rgb
let startedAt = 0
let cohesionNow = 1
const reduceMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function buildPoints() {
  const n = props.points || Math.round(Math.min(900, Math.max(140, props.size * 6)))
  const golden = Math.PI * (3 - Math.sqrt(5))
  sphere = new Float32Array(n * 3)
  scatter = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n
    const r = Math.sqrt(1 - y * y)
    const p = i * golden
    sphere.set([Math.cos(p) * r, y, Math.sin(p) * r], i * 3)
    // 흩어진 시작 위치 (assemble용). 캔버스 밖으로 나가 잘리지 않도록 구체 바로 바깥 껍질에서 시작
    const d = 0.3 + Math.random() * 0.95
    const th = Math.random() * Math.PI * 2
    const ph = Math.acos(2 * Math.random() - 1)
    scatter.set([d * Math.sin(ph) * Math.cos(th), d * Math.cos(ph), d * Math.sin(ph) * Math.sin(th)], i * 3)
  }
}

/** 테마 토큰 "r,g,b" → [r, g, b] */
function readColor() {
  const token = props.color || (STATES[props.state] || STATES.idle).token
  const el = canvas.value?.closest('.v-theme--dark, .v-theme--light') || document.body
  const raw = getComputedStyle(el).getPropertyValue(`--v-theme-${token}`).trim()
  const parts = raw.split(',').map(Number)
  if (parts.length === 3 && parts.every((v) => !Number.isNaN(v))) targetRgb = parts
}

const lerp = (a, b, t) => a + (b - a) * t
const easeOut = (x) => 1 - Math.pow(1 - x, 3)

function draw(ts) {
  const c = canvas.value
  if (!c) return
  const s = props.size
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  if (c.width !== s * dpr) {
    c.width = s * dpr
    c.height = s * dpr
  }
  const ctx = c.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, s, s)

  const target = STATES[props.state] || STATES.idle
  amp = lerp(amp, target.amp, 0.08)
  speed = lerp(speed, target.speed, 0.06)
  rgb = rgb.map((v, i) => lerp(v, targetRgb[i], 0.08))
  cohesionNow = reduceMotion ? props.cohesion : lerp(cohesionNow, props.cohesion, 0.05)
  rot += reduceMotion ? 0 : speed

  const t = ts / 1000
  // 모으기 진행도는 performance.now() 기준 (rAF 타임스탬프와 시계가 다를 수 있음)
  const asm = props.assemble && !reduceMotion ? easeOut(Math.max(0, Math.min(1, (performance.now() - startedAt) / 1600))) : 1
  // 모인 정도: 등장 애니메이션 × cohesion (흩어진 점도 보이도록 투명도는 asm만 반영)
  const form = asm * cohesionNow
  const R = s * 0.38
  const cx = s / 2
  const cy = s / 2
  const cosR = Math.cos(rot)
  const sinR = Math.sin(rot)
  const tilt = 0.35
  const cosT = Math.cos(tilt)
  const sinT = Math.sin(tilt)
  const dot = Math.max(0.6, s / 110)
  const [r, g, b] = rgb.map(Math.round)

  for (let i = 0; i < sphere.length; i += 3) {
    let x = lerp(scatter[i], sphere[i], form)
    let y = lerp(scatter[i + 1], sphere[i + 1], form)
    let z = lerp(scatter[i + 2], sphere[i + 2], form)
    // 표면이 살짝 출렁임
    const wobble = 1 + amp * Math.sin(t * 2.4 + y * 5 + x * 3)
    x *= wobble
    y *= wobble
    z *= wobble
    // y축 회전 후 x축으로 살짝 기울임
    const x1 = x * cosR - z * sinR
    const z1 = x * sinR + z * cosR
    const y1 = y * cosT - z1 * sinT
    const z2 = y * sinT + z1 * cosT
    // 0(뒤) ~ 1(앞). 모이는 중에는 점이 구체 밖(|z|>1)에 있으므로 범위를 묶는다 (반지름이 음수가 되면 arc가 예외)
    const depth = Math.min(1, Math.max(0, (z2 + 1) / 2))
    ctx.fillStyle = `rgba(${r},${g},${b},${(0.18 + depth * 0.82) * asm})`
    ctx.beginPath()
    ctx.arc(cx + x1 * R, cy + y1 * R, dot * (0.55 + depth * 0.6), 0, Math.PI * 2)
    ctx.fill()
  }
}

function frame(ts) {
  if (visible) draw(ts)
  raf = reduceMotion ? 0 : requestAnimationFrame(frame)
}

function start() {
  cancelAnimationFrame(raf)
  startedAt = performance.now()
  raf = requestAnimationFrame(frame)
}

onMounted(() => {
  cohesionNow = props.cohesion
  buildPoints()
  readColor()
  rgb = [...targetRgb]
  start()
  // 화면 밖에서는 그리지 않음
  observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))
  observer.observe(canvas.value)
})

watch(
  () => [props.state, props.color, props.cohesion, theme.global.name.value],
  () => {
    // 테마 클래스가 바뀐 다음 프레임에 색을 읽는다
    requestAnimationFrame(readColor)
    if (reduceMotion) requestAnimationFrame((ts) => draw(ts))
  }
)
watch(() => props.size, () => buildPoints())

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  observer?.disconnect()
})
</script>

<style scoped>
.dot-orb {
  display: block;
  flex: none;
}
</style>
