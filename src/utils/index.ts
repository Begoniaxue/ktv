export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout> | null = null
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

export function throttle<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let lastTime = 0
  return (...args: Parameters<T>) => {
    const now = Date.now()
    if (now - lastTime >= delay) {
      lastTime = now
      fn(...args)
    }
  }
}

export function getPinyinInitial(text: string): string {
  const map: Record<string, string> = {
    '夜': 'Y', '曲': 'Q', '青': 'Q', '花': 'H', '瓷': 'C', '稻': 'D', '香': 'X',
    '周': 'Z', '杰': 'J', '伦': 'L', '陈': 'C', '奕': 'Y', '迅': 'X', '刘': 'L',
    '若': 'R', '英': 'Y', '邓': 'D', '紫': 'Z', '棋': 'Q', '薛': 'X', '谦': 'Q',
    '海': 'H', '阔': 'K', '天': 'T', '空': 'K', '光': 'G', '辉': 'H', '岁': 'S',
    '月': 'Y', '后': 'H', '来': 'L', '泡': 'P', '沫': 'M', '年': 'N',
    '之': 'Z', '外': 'W', '演': 'Y', '员': 'Y', '告': 'G', '白': 'B', '气': 'Q',
    '球': 'Q', '小': 'X', '幸': 'X', '运': 'Y', '体': 'T', '面': 'M', '说': 'S',
    '散': 'S', '就': 'J', '起': 'Q', '风': 'F', '了': 'L', '芒': 'M', '种': 'Z',
    '左': 'Z', '手': 'S', '指': 'Z', '刚': 'G', '好': 'H',
  }
  return text.split('').map(char => map[char] || char.toUpperCase()).join('')
}
