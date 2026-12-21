// 종류 이름으로 고르는 표시용 아이콘 (데이터에는 영향 없음)
export function petIcon(typeName = '') {
  if (/고양이|cat/i.test(typeName)) return '🐱'
  if (/개|강아지|dog/i.test(typeName)) return '🐶'
  if (/새|bird/i.test(typeName)) return '🐦'
  if (/토끼|rabbit/i.test(typeName)) return '🐰'
  if (/햄스터|hamster/i.test(typeName)) return '🐹'
  return '🐾'
}
