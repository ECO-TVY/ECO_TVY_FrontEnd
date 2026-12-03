# ECO_TVY FrontEnd

사진 한 장으로 쓰레기 종류를 분류하고, 등록한 주소 기준으로 **배출 요일·방법·가까운 배출 장소**를 알려주는 웹앱입니다.
Vue 3 + Vite + Vuetify 3. 백엔드는 `../ECO_TVY_Dashboard`(Spring Boot)입니다.

## 시작하기

```sh
cp .env.example .env   # API 주소, 카카오 JS 키 설정
npm install
npm run dev            # http://localhost:5173
```

| 명령 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run build` | 프로덕션 빌드 (`dist/`, 서비스 워커 포함) |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm run lint` | ESLint (자동 수정) |
| `npm run format` | Prettier |

### 환경 변수

| 이름 | 설명 |
|---|---|
| `VITE_API_BASE_URL` | 백엔드 주소. 기본 `http://localhost:8083` |
| `VITE_KAKAO_JS_KEY` | 카카오 지도 JavaScript 키. 없으면 주소 좌표 변환 대신 "현재 위치로 설정"을 안내하고, 배출 장소는 지도 없이 목록만 보여줍니다. 카카오 콘솔의 Web 플랫폼에 개발 주소를 등록해야 합니다. |

## 폴더 구조

```
src/
  api/          axios 인스턴스(http.js), 사용자 API(endpoints.js), 관리자 API(admin.js)
  components/
    common/     화면 공통 부품 (아래 '공통 컴포넌트' 참고)
    dashboard/  대시보드 카드 (분류, 프로필, 기록, 배출 장소, 통계)
    history/    기록 목록 항목, 기록 상세 시트
    waste/      배출 상태 배너, 배출 방법, 오분류 신고 (분류 결과·기록 상세 공용)
    admin/      관리자 탭 패널
  composables/  useNotify(전역 알림), useThemePreference(라이트/다크)
  constants/    쓰레기 종류, 신뢰도 기준값
  stores/       auth(로그인), pendingPhoto(하단 [촬영] → 분류 카드 전달)
  utils/        format(날짜·퍼센트), schedule(배출 요일 해석), address(우편번호·카카오)
  views/        화면 단위 (라우트)
build/
  mdiIcons.js   아이콘 자동 등록 Vite 플러그인 (아래 참고)
```

## 개발 규칙

### 디자인: 흑백 미니멀 + 쓰레기 종류 색
기본 테마는 기기 설정(자동)을 따릅니다. 분리수거장(밖, 낮)에서 쓰는 일이 많아서, 밝은 화면을 쓰는 사람에게 검은 화면을 강요하지 않습니다. 계정 메뉴에서 밝게·어둡게로 고정할 수 있습니다.

- **바탕은 흑백, 색은 의미가 있을 때만.** 주요 버튼은 `color="primary"`(잉크색) 단색입니다.
  - **쓰레기 종류 색**: 종류 8개마다 고유 색이 있습니다(`constants/wasteTypes.js`의 `color`). 분류 결과 구체, 종류 아이콘, 기록의 색 점, 통계 막대, 필터 칩 아이콘에 씁니다. **글자에는 쓰지 않고**, 종류 이름은 항상 글자로 함께 보여줍니다(색만으로 구분하지 않음).
  - 초록 `secondary`는 브랜드(대기 중 구체·로고)와 레벨 진행에, `success/info/warning/error`는 상태에만 씁니다.
- **점 구체 = 분류 상태.** 홈의 구체 하나가 대기(천천히 회전) → 분석 중(출렁임) → 결과(종류 색으로 모이고 가운데 종류 아이콘)로 바뀝니다. AI가 확신하지 못한 결과는 점이 덜 모인 채로 남습니다(`cohesion`).
- **그림자 대신 얇은 선.** 카드는 기본으로 테두리만 있고(`flat` + `border`), 상단 바·하단 탭·다이얼로그는 유리 면(반투명 + 흐림)입니다.
- **장식 금지.** 코너 브래킷, 스캔라인, 대문자 라벨 같은 'HUD' 장식은 쓰지 않습니다. 움직임은 점 구체(`DotOrb`) 하나로 표현합니다.
- 제목은 크지 않게(카드 제목 17px, 화면 제목 22px), 굵기 600.

### 색은 테마 토큰으로
`plugins/vuetify.js`에 라이트/다크 토큰이 정의돼 있습니다. 팔레트 이름(`green-darken-2`)이나 hex 대신 토큰을 쓰세요.

- 템플릿: `color="primary"`, `class="bg-surface-container"`, `color="warning"`
- CSS: `rgb(var(--v-theme-secondary))`, `rgba(var(--v-theme-on-surface), 0.04)`, 선은 `var(--line)`·`var(--line-2)`
- 상태 배너(옅은 배경 + 진한 글자): `success-container`/`on-success-container` (info, warning, error도 같은 형태)
- 쓰레기 종류 색: `waste-plastic`, `waste-can`, `waste-paper`, `waste-food`, `waste-general`, `waste-glass`, `waste-battery`, `waste-light-bulb`. 직접 쓰기보다 `wasteTypeOf(type).color`나 `WasteTypeIcon`을 쓰세요. 대비는 다크 6:1, 라이트 4.5:1 이상입니다.
- 유리 면: `class="glass"`

이렇게 하면 다크·라이트가 자동으로 따라옵니다. 대비 기준(WCAG AA)은 토큰 값에 맞춰 두었습니다.

### 공통 컴포넌트 (`components/common`)
같은 모양을 화면마다 다시 만들지 말고 아래를 쓰세요.

| 컴포넌트 | 용도 |
|---|---|
| `PageHeader` | 화면 제목 (+ 뒤로 가기, 오른쪽 동작) |
| `CardHeader` | 카드 제목 (아이콘·제목·부제·오른쪽 동작) |
| `PanelHeader` | 관리자 패널 머리 (제목·설명·새로고침·동작) |
| `AuthLayout` | 로그인·가입·비밀번호 화면 틀 |
| `ConfirmDialog` | 확인 창 (`danger`면 빨간 버튼, 확인 중엔 닫히지 않음) |
| `EmptyState` / `ErrorState` | 빈 상태 / 오류 + 다시 시도 |
| `PhotoThumb` | 사진 + 못 불러올 때 대체 아이콘 (썸네일 `size`, 카드 이미지 `height`) |
| `StatTile` | 숫자 하나가 요점인 타일 |
| `PostcodeDialog` / `AddressPicker` | 우편번호 검색 / 주소 + 좌표 입력 |
| `DotOrb` | 점 구체 (`state`: idle·busy·success·error, `color`: 색 토큰, `cohesion`: 모인 정도, `assemble`: 모이며 등장) |
| `WasteTypeIcon` | 쓰레기 종류 아이콘 (종류 색 원 + 아이콘) |
| `RankedBars` | 순위 가로 막대 (행마다 `color` 토큰 가능) |

날짜·숫자는 `utils/format.js`(`formatDate`, `formatDateTime`, `formatNumber`, `percent`)를 씁니다.

### 아이콘은 이름만 쓰면 됨
`<v-icon icon="mdi-recycle" />`처럼 [Material Design Icons](https://pictogrammers.com/library/mdi/) 이름을 그대로 쓰세요.
`build/mdiIcons.js`가 코드에서 쓰인 이름만 모아 `src/plugins/icons.generated.js`(자동 생성, git 제외)를 만들고 SVG로 번들합니다.
아이콘 폰트 전체(약 1MB)를 내려받지 않습니다. 없는 이름을 쓰면 빌드가 실패하고, 개발 서버에서는 경고가 뜹니다.

- 아이콘 이름은 문자열 리터럴로 쓰세요. `` `mdi-${name}` ``처럼 조합하면 찾지 못합니다.

### 알림, 빈 상태, 오류
- 알림: `import { notify } from '@/composables/useNotify'` → `notify('저장했습니다.', { type: 'success' })`
- 카드 안의 빈 상태: `EmptyState`. 오류: `ErrorState`. 오류에는 가능하면 `@retry`를 연결하세요.

### 배출 요일 형식
"오늘 배출 가능" 판단(`utils/schedule.js`)은 `월·수·금`, `월~금`, `매일`, `평일`, `주말` 형식과 `18:00 ~ 24:00`, `20:00 ~ 06:00` 같은 시간을 해석합니다.
해석할 수 없는 표현(예: "격주 화요일")은 판단하지 않고 원문만 보여줍니다.

## 배포 (PWA)

`npm run build` 결과물에는 웹 앱 매니페스트와 서비스 워커(`sw.js`)가 포함되어 홈 화면에 설치할 수 있습니다.

- 정적 파일(앱 화면)만 캐시하고 **API 응답은 캐시하지 않습니다.**
- Spring Boot가 `dist`를 함께 서빙하는 경우 `/api`, `/swagger`, `/v3/api-docs`, `/actuator`, `/oauth2` 경로로의 페이지 이동은 서비스 워커가 가로채지 않습니다. 다른 서버 경로가 생기면 `vite.config.js`의 `navigateFallbackDenylist`에 추가하세요.
- 새 버전을 배포하면 다음 방문 때 자동으로 업데이트됩니다.

## 브라우저 지원

최신 Chrome, Safari(iOS 포함), Edge, Firefox. 카메라 촬영과 현재 위치는 HTTPS(또는 localhost)에서만 동작합니다.
