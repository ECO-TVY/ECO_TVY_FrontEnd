<template>
  <v-card class="h-100">
    <CardHeader
      icon="mdi-camera-outline"
      title="쓰레기 분류하기"
      subtitle="사진을 고르면 AI가 바로 종류와 우리 동네 배출 방법을 알려드려요."
    >
      <template #append>
        <v-btn
          v-if="file && !classifying"
          variant="text"
          size="small"
          prepend-icon="mdi-restore"
          @click="reset"
        >
          새 사진
        </v-btn>
      </template>
    </CardHeader>

    <v-card-text class="px-6 pb-6">
      <v-row>
        <!-- 이미지 선택 영역 -->
        <v-col cols="12" sm="5">
          <div
            class="dropzone"
            :class="{ 'dropzone--over': dragOver, 'dropzone--filled': previewUrl, 'dropzone--busy': classifying }"
            role="button"
            tabindex="0"
            :aria-label="previewUrl ? '다른 사진 선택' : '분류할 사진 선택'"
            :aria-disabled="classifying"
            @click="pickFile('album')"
            @keydown.enter.prevent="pickFile('album')"
            @keydown.space.prevent="pickFile('album')"
            @dragover.prevent="dragOver = !classifying"
            @dragleave.prevent="dragOver = false"
            @drop.prevent="onDrop"
          >
            <img v-if="previewUrl" :src="previewUrl" alt="선택한 사진 미리보기" class="preview" />
            <div v-else class="text-center text-medium-emphasis pa-4">
              <v-icon icon="mdi-cloud-upload-outline" size="40" class="mb-2" />
              <div class="text-body-2">{{ isTouch ? '눌러서 사진을 선택하세요' : '클릭하거나 사진을 끌어다 놓으세요' }}</div>
              <div class="text-caption">JPG, PNG · 최대 20MB</div>
            </div>
            <!-- 분석 중: 사진을 살짝 어둡게 (진행 상태는 오른쪽/아래 점 구체가 보여준다) -->
            <div v-if="classifying" class="busy-overlay" aria-hidden="true" />
          </div>

          <!-- capture가 있으면 모바일에서 카메라만 열리므로 앨범용 input은 capture 없이 따로 둔다 -->
          <input ref="fileInput" type="file" accept="image/*" class="d-none" @change="onFileChange" />
          <input
            ref="cameraInput"
            type="file"
            accept="image/*"
            capture="environment"
            class="d-none"
            @change="onFileChange"
          />
          <!-- 터치 기기에서만: 촬영 / 앨범 선택을 명시적으로 분리 -->
          <div v-if="isTouch" class="d-flex ga-2 mt-3">
            <v-btn
              class="flex-1-1"
              :variant="file ? 'outlined' : 'flat'"
              :color="file ? undefined : 'primary'"
              prepend-icon="mdi-camera-outline"
              :disabled="classifying"
              @click="pickFile('camera')"
            >
              촬영
            </v-btn>
            <v-btn
              class="flex-1-1"
              variant="outlined"
              prepend-icon="mdi-image-multiple-outline"
              :disabled="classifying"
              @click="pickFile('album')"
            >
              앨범
            </v-btn>
          </div>
        </v-col>

        <!-- 결과 영역 -->
        <v-col cols="12" sm="7" aria-live="polite">
          <!--
            점 구체 하나가 상태를 따라 바뀐다: 대기(천천히 회전) → 분석 중(출렁임) → 결과(종류 색으로 모임) / 오류.
            AI가 확신하지 못한 결과는 점이 덜 모인 채로 남는다. 같은 요소를 계속 써서 색·모양이 이어서 바뀐다.
          -->
          <div class="orb-row" :class="{ 'orb-row--idle': phase === 'idle' }">
            <div class="orb-wrap" :style="{ width: `${orbSize}px`, height: `${orbSize}px` }">
              <DotOrb
                :size="orbSize"
                :state="orbState"
                :color="result ? resultType.color : ''"
                :cohesion="result && lowConfidence ? 0.55 : 1"
              />
              <span
                v-if="result"
                class="orb-icon glass"
                :style="{ color: `rgb(var(--v-theme-${resultType.color}))` }"
                aria-hidden="true"
              >
                <v-icon :icon="resultType.icon" size="22" />
              </span>
            </div>

            <!-- 1) 분석 중: 실제 진행 단계(업로드 → 서버 처리)만 보여준다 -->
            <div v-if="phase === 'busy'" class="min-w-0">
              <div class="text-subtitle-1 font-weight-bold">{{ stageText }}</div>
              <div class="text-body-2 text-medium-emphasis">{{ stageSub }}</div>
            </div>

            <!-- 2) 오류 -->
            <div v-else-if="phase === 'error'" class="min-w-0">
              <div class="text-subtitle-1 font-weight-bold">분류하지 못했어요</div>
              <div class="text-body-2 text-medium-emphasis">{{ errorMessage }}</div>
            </div>

            <!-- 3) 결과: 종류 이름을 크게. 색은 구체에만, 글자는 잉크색 -->
            <div v-else-if="phase === 'result'" class="min-w-0 flex-1-1">
              <div class="text-caption text-medium-emphasis">분류 결과</div>
              <div class="text-h5 font-weight-bold result-name">
                {{ result.wasteTypeDisplayName || resultType.label }}
              </div>
              <div class="text-body-2 mt-1" :class="lowConfidence ? 'text-warning' : 'text-medium-emphasis'">
                <v-icon
                  :icon="lowConfidence ? 'mdi-alert-outline' : 'mdi-check-decagram-outline'"
                  size="16"
                  class="mr-1"
                />신뢰도 {{ percent(result.confidence) }}
              </div>
            </div>

            <!-- 4) 처음 상태 -->
            <div v-else class="text-body-2 text-medium-emphasis">사진을 고르면 바로 분석을 시작해요.</div>
          </div>

          <!-- 분석 중 단계 + 취소 -->
          <div v-if="phase === 'busy'" class="mt-3">
            <ol class="stages text-body-2">
              <li v-for="s in STAGES" :key="s.key" :class="stageClass(s.key)">
                <v-icon :icon="stageIcon(s.key)" size="18" class="mr-2" />{{ s.label }}
              </li>
            </ol>
            <v-progress-linear
              v-if="stage === 'upload'"
              :model-value="uploadPct"
              rounded
              height="4"
              class="mt-2"
              aria-label="업로드 진행률"
            />
            <v-btn variant="text" size="small" class="mt-2 px-1" prepend-icon="mdi-close" @click="cancel">
              취소
            </v-btn>
          </div>

          <!-- 오류: 같은 사진으로 바로 재시도 -->
          <v-btn
            v-else-if="phase === 'error' && retryable && file"
            variant="outlined"
            class="mt-3"
            prepend-icon="mdi-refresh"
            @click="classify"
          >
            다시 시도
          </v-btn>

          <div v-else-if="phase === 'result'" class="result mt-4">
            <!-- 신뢰도가 낮으면 결과를 단정하지 않고 확인을 요청 -->
            <v-alert
              v-if="lowConfidence"
              type="warning"
              color="warning"
              variant="tonal"
              density="compact"
              class="mb-3"
              icon="mdi-help-circle-outline"
            >
              AI가 확신하지 못했어요. 결과가 다르다면 아래에서 실제 종류를 알려주세요.
            </v-alert>

            <DisposalStatus :day="result.disposalDay" :time="result.disposalTime" class="mb-4" />
            <DisposalGuide :guide="result.disposalGuide" class="mb-3" />

            <v-divider class="my-3" />
            <ReportPicker
              :classification-id="result.classificationId"
              :current-type="result.wasteType"
              :start-open="lowConfidence"
              :prompt="lowConfidence ? '이 사진은 실제로 어떤 종류인가요?' : '실제 종류를 골라 주세요.'"
              @reported="emit('reported')"
            />
          </div>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useDisplay } from 'vuetify'
import { classifyWaste } from '@/api/endpoints'
import { toErrorMessage } from '@/api/http'
import { LOW_CONFIDENCE, wasteTypeOf } from '@/constants/wasteTypes'
import { percent } from '@/utils/format'
import DisposalStatus from '@/components/waste/DisposalStatus.vue'
import DisposalGuide from '@/components/waste/DisposalGuide.vue'
import ReportPicker from '@/components/waste/ReportPicker.vue'
import CardHeader from '@/components/common/CardHeader.vue'
import DotOrb from '@/components/common/DotOrb.vue'
import { usePendingPhotoStore } from '@/stores/pendingPhoto'

const emit = defineEmits(['classified', 'reported'])

const MAX_BYTES = 20 * 1024 * 1024 // 백엔드 spring.servlet.multipart.max-file-size
// 서버 처리가 이 시간을 넘으면 "오래 걸리고 있어요" 안내
const SLOW_MS = 10000

const STAGES = [
  { key: 'upload', label: '사진 업로드' },
  { key: 'analyze', label: 'AI 분석 · 우리 동네 배출 규정 확인' }
]

const fileInput = ref(null)
const cameraInput = ref(null)
// 마우스 없는 터치 기기(폰·태블릿)에서만 촬영 버튼 노출. 데스크톱에서 capture는 무시되어 의미 없음
const isTouch = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches

const file = ref(null)
const previewUrl = ref('')
const dragOver = ref(false)
const classifying = ref(false)
const errorMessage = ref('')
// 분류 요청 자체가 실패했을 때만 "다시 시도" (파일 형식 오류 등은 재시도 의미 없음)
const retryable = ref(false)
const result = ref(null)

const stage = ref('upload') // upload | analyze
const uploadPct = ref(0)
const slow = ref(false)
let controller = null
let slowTimer = null

const resultType = computed(() => wasteTypeOf(result.value?.wasteType))
const lowConfidence = computed(() => result.value?.confidence != null && result.value.confidence < LOW_CONFIDENCE)

const { smAndDown } = useDisplay()
const orbSize = computed(() => (smAndDown.value ? 76 : 96))
const phase = computed(() =>
  classifying.value ? 'busy' : errorMessage.value ? 'error' : result.value ? 'result' : 'idle'
)
const orbState = computed(() => ({ busy: 'busy', error: 'error', result: 'success' })[phase.value] || 'idle')

const stageText = computed(() => (stage.value === 'upload' ? '사진을 올리는 중' : 'AI가 분석하는 중'))
const stageSub = computed(() => {
  if (stage.value === 'upload') return `${uploadPct.value}% 업로드됨`
  return slow.value ? '평소보다 오래 걸리고 있어요. 조금만 기다려 주세요.' : '보통 몇 초면 끝나요.'
})
const stageIndex = (key) => STAGES.findIndex((s) => s.key === key)
const stageClass = (key) => {
  const diff = stageIndex(key) - stageIndex(stage.value)
  return diff < 0 ? 'stage--done' : diff === 0 ? 'stage--active' : 'stage--todo'
}
const stageIcon = (key) => {
  const diff = stageIndex(key) - stageIndex(stage.value)
  return diff < 0 ? 'mdi-check-circle' : diff === 0 ? 'mdi-circle-slice-5' : 'mdi-circle-outline'
}

function pickFile(source = 'album') {
  if (classifying.value) return
  ;(source === 'camera' ? cameraInput : fileInput).value.click()
}

function onFileChange(e) {
  setFile(e.target.files?.[0])
  e.target.value = '' // 같은 파일을 다시 골라도 change가 발생하도록
}

function onDrop(e) {
  dragOver.value = false
  if (!classifying.value) setFile(e.dataTransfer.files?.[0])
}

function setFile(f) {
  if (!f) return
  errorMessage.value = ''
  retryable.value = false
  if (!f.type.startsWith('image/')) {
    errorMessage.value = '이미지 파일만 올릴 수 있습니다.'
    return
  }
  if (f.size > MAX_BYTES) {
    errorMessage.value = '20MB 이하의 사진을 올려 주세요.'
    return
  }
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  file.value = f
  previewUrl.value = URL.createObjectURL(f)
  result.value = null
  // 사진을 고르면 곧바로 분류 (버튼 한 번 더 누르는 단계 제거)
  classify()
}

function clearTimers() {
  clearTimeout(slowTimer)
  slowTimer = null
}

async function classify() {
  if (!file.value || classifying.value) return
  classifying.value = true
  errorMessage.value = ''
  result.value = null
  stage.value = 'upload'
  uploadPct.value = 0
  slow.value = false
  controller = new AbortController()

  try {
    result.value = await classifyWaste(file.value, {
      signal: controller.signal,
      onUploadProgress(ratio) {
        uploadPct.value = Math.round(ratio * 100)
        if (ratio >= 1 && stage.value === 'upload') {
          stage.value = 'analyze'
          slowTimer = setTimeout(() => (slow.value = true), SLOW_MS)
        }
      }
    })
    emit('classified', result.value)
  } catch (error) {
    if (error.code === 'ERR_CANCELED') return // 사용자가 취소 → 조용히 종료
    retryable.value = true
    // 5xx는 대부분 AI 서버/S3 실패 → 백엔드의 일반 오류 문구보다 구체적으로 안내
    errorMessage.value =
      error.code === 'ECONNABORTED'
        ? '분석 시간이 너무 오래 걸려 중단했어요. 잠시 후 다시 시도해 주세요.'
        : error.response?.status >= 500
          ? '분류에 실패했습니다. AI 서버 상태를 확인하거나 잠시 후 다시 시도해 주세요.'
          : toErrorMessage(error)
  } finally {
    clearTimers()
    controller = null
    classifying.value = false
  }
}

function cancel() {
  controller?.abort()
}

function reset() {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  file.value = null
  previewUrl.value = ''
  result.value = null
  errorMessage.value = ''
}

// 하단 내비게이션 [촬영]으로 찍은 사진이 들어오면 바로 분류 (다른 화면에서 찍은 경우 포함)
const pendingPhoto = usePendingPhotoStore()
// 분석 중에 새 사진이 들어오면 끝난 뒤에 이어서 처리
watch(
  () => [pendingPhoto.file, classifying.value],
  ([f, busy]) => {
    if (f && !busy) setFile(pendingPhoto.take())
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  controller?.abort()
  clearTimers()
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
})
</script>

<style scoped>
.dropzone {
  position: relative;
  aspect-ratio: 1 / 1;
  max-height: 260px; /* 모바일 전체 너비에서 정사각형이 너무 커지지 않도록 */
  width: 100%;
  border: 1px dashed rgba(var(--v-theme-on-surface), 0.22);
  border-radius: var(--radius-card);
  background: rgb(var(--v-theme-surface-container));
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  overflow: hidden;
  transition:
    border-color 0.15s,
    background-color 0.15s;
}
.dropzone:hover,
.dropzone:focus-visible,
.dropzone--over {
  border-color: rgba(var(--v-theme-on-surface), 0.5);
  background: rgb(var(--v-theme-surface-container-high));
  outline: none;
}
.dropzone--filled {
  border-style: solid;
}
.dropzone--busy {
  cursor: progress;
}
.preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 분석 중: 사진 위에 어두운 막 + 점 구체 */
.busy-overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(10, 10, 11, 0.45);
  pointer-events: none;
}

.orb-row {
  display: flex;
  align-items: center;
  gap: 16px;
}
/* 처음 상태: 구체를 가운데 크게 */
.orb-row--idle {
  flex-direction: column;
  justify-content: center;
  text-align: center;
  padding: 32px 0;
}
.orb-wrap {
  position: relative;
  flex: none;
}
/* 구체 가운데 종류 아이콘 (유리 원판 위) */
.orb-icon {
  position: absolute;
  inset: 0;
  margin: auto;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: grid;
  place-items: center;
}
.result-name {
  word-break: keep-all;
}
.stages {
  list-style: none;
  padding: 0;
  margin: 0;
}
.stages li {
  display: flex;
  align-items: center;
  padding: 4px 0;
}
.stage--done {
  color: rgb(var(--v-theme-primary));
}
.stage--active {
  font-weight: 600;
}
.stage--todo {
  opacity: 0.5;
}
.min-w-0 {
  min-width: 0;
}
</style>
