/**
 * 백엔드 WasteType enum과 동일한 순서/이름.
 * color = 종류별 테마 토큰 (plugins/vuetify.js). 구체·아이콘·차트 등 그래픽에만 쓰고 글자는 잉크색 그대로 둔다.
 */
export const WASTE_TYPES = [
  { value: 'PLASTIC', label: '플라스틱', icon: 'mdi-bottle-soda-classic-outline', color: 'waste-plastic' },
  { value: 'CAN', label: '캔', icon: 'mdi-cup-outline', color: 'waste-can' },
  { value: 'PAPER', label: '종이', icon: 'mdi-newspaper-variant-outline', color: 'waste-paper' },
  { value: 'FOOD', label: '음식물', icon: 'mdi-food-apple-outline', color: 'waste-food' },
  { value: 'GENERAL', label: '일반쓰레기', icon: 'mdi-trash-can-outline', color: 'waste-general' },
  { value: 'GLASS', label: '유리', icon: 'mdi-bottle-wine-outline', color: 'waste-glass' },
  { value: 'BATTERY', label: '건전지', icon: 'mdi-battery', color: 'waste-battery' },
  { value: 'LIGHT_BULB', label: '형광등', icon: 'mdi-lightbulb-outline', color: 'waste-light-bulb' }
]

const byValue = Object.fromEntries(WASTE_TYPES.map((t) => [t.value, t]))

export function wasteTypeOf(value) {
  return byValue[value] || { value, label: value, icon: 'mdi-help-circle-outline', color: 'waste-general' }
}

/** AI 신뢰도가 이 값 미만이면 결과를 단정하지 않고 사용자 확인을 요청한다 */
export const LOW_CONFIDENCE = 0.6
