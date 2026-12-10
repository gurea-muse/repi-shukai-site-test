/**
 * 集会日（毎月第2土曜日）の計算。日本時間（Asia/Tokyo）基準。
 * 元の1ファイル版と同じルール: その月の第2土曜 22:00〜23:00。
 * 当日の 23:00 を過ぎたら翌月の回が「次回」になる。
 */

const WD_JA = ['日', '月', '火', '水', '木', '金', '土'] as const

/** JST での「今」を返す */
export function jstNow(): Date {
  return new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }))
}

/** その年月の第2土曜日（22:00）を返す */
export function secondSaturday(year: number, month: number): Date {
  const first = new Date(year, month, 1)
  const add = (6 - first.getDay() + 7) % 7
  return new Date(year, month, 8 + add, 22, 0, 0, 0)
}

/** 次回の集会日時を返す */
export function nextGathering(from: Date = jstNow()): Date {
  let y = from.getFullYear()
  let m = from.getMonth()
  const cand = secondSaturday(y, m)
  const end = new Date(cand)
  end.setHours(23, 0, 0, 0)
  if (from > end) {
    m += 1
    if (m > 11) {
      m = 0
      y += 1
    }
    return secondSaturday(y, m)
  }
  return cand
}

/** 次回以降 n 回分の集会日時を返す */
export function upcomingGatherings(n: number, from: Date = jstNow()): Date[] {
  const first = nextGathering(from)
  const out: Date[] = []
  let y = first.getFullYear()
  let m = first.getMonth()
  for (let i = 0; i < n; i++) {
    out.push(secondSaturday(y, m))
    m += 1
    if (m > 11) {
      m = 0
      y += 1
    }
  }
  return out
}

/** 2026年12月12日（土） */
export function fmtFull(d: Date): string {
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日（${WD_JA[d.getDay()]}）`
}

/** 12.12 */
export function fmtShort(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${mm}.${dd}`
}

/** 次回までの残り日数（暦日で数え、当日は 0） */
export function daysToGo(next: Date, from: Date = jstNow()): number {
  const nextDate = Date.UTC(next.getFullYear(), next.getMonth(), next.getDate())
  const fromDate = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())
  return Math.max(0, Math.round((nextDate - fromDate) / 86400000))
}
