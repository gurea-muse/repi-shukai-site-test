/**
 * フォトコン審査ページのデータ型と集計ロジック。
 * データはすべて CSV の取り込みとブラウザ内保存（localStorage）で扱い、
 * リポジトリには含めない。
 */
import { PHOTO_CONTEST_ROUND_LABEL } from '../config'
import { parseCsv, parseCsvRaw } from './csv'

/** 審査項目（3項目のみ。テーマ適合は対象外） */
export const CRITERIA_KEYS = ['charm', 'composition', 'originality'] as const
export type CriterionKey = (typeof CRITERIA_KEYS)[number]

export const CRITERION_LABELS: Record<CriterionKey, string> = {
  charm: '魅力',
  composition: '構図',
  originality: '独創性',
}

/** 応募1件 */
export interface Entry {
  url: string
  userName: string
  atId: string
  categories: string[]
}

/** 1投稿に対する1審査員の採点（null = 未採点） */
export type ScoreSet = Record<CriterionKey, number | null>

export const emptyScoreSet = (): ScoreSet => ({
  charm: null,
  composition: null,
  originality: null,
})

/** 審査結果CSVの1行 */
export interface ResultRow {
  judge: string
  url: string
  userName: string
  atId: string
  categories: string[]
  scores: ScoreSet
  /** 審査員が記入したコメント（旧形式のCSVでは空文字） */
  comment: string
}

/**
 * 審査結果CSVのダウンロードファイル名を作る。
 * 審査員名の前後の空白を取り除き、ファイル名に使えない文字・制御文字と
 * 末尾のドット／半角スペースだけを除去する。CSV内の審査員名は変更しない。
 */
export function resultCsvFilename(judgeName: string): string {
  const sanitizedName = judgeName
    .trim()
    .replace(/[\\/:*?"<>|\u0000-\u001F\u007F-\u009F]/g, '')
    .replace(/[. ]+$/, '')
  return `${PHOTO_CONTEST_ROUND_LABEL}_${sanitizedName || '審査員名未入力'}.csv`
}

const toScore = (v: string | undefined): number | null => {
  if (v === undefined) return null
  const n = Number(v.trim())
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null
}

const splitCategories = (v: string | undefined): string[] =>
  (v ?? '')
    .split('/')
    .map((s) => s.trim())
    .filter((s) => s !== '')

/**
 * カテゴリー列が無いCSVでは、投稿文中のハッシュタグのうち
 * 「フォトコン」を含むものをカテゴリーとして抽出する（旧形式への対応）。
 */
function deriveCategoriesFromText(text: string | undefined): string[] {
  if (!text) return []
  const found: string[] = []
  for (const m of text.matchAll(/#[^\s#]+/g)) {
    const tag = m[0]
    if (tag.includes('フォトコン') && !found.includes(tag)) found.push(tag)
  }
  return found
}

/** 応募CSV（拡張機能のブックマーク出力）を Entry 配列に変換する */
export function parseEntriesCsv(text: string): Entry[] {
  const rows = parseCsv(text)
  const entries: Entry[] = []
  for (const r of rows) {
    const url = r['投稿URL'] ?? ''
    if (!url) continue
    const fromColumn = splitCategories(r['カテゴリー'])
    const categories =
      fromColumn.length > 0 ? fromColumn : deriveCategoriesFromText(r['投稿メモ・内容'])
    entries.push({
      url,
      userName: r['投稿者名'] ?? '',
      atId: r['@ID'] ?? '',
      categories,
    })
  }
  return entries
}

/** 審査員ごとの結果CSVに必須の列名（コメント列が無い旧形式も取り込めるよう、コメントは含めない） */
export const RESULT_CSV_REQUIRED_HEADERS = ['投稿URL', '魅力', '構図', '独創性'] as const

/**
 * 結果CSVのヘッダー行を検証する。
 * 「魅力合計」「合計」「平均」などを持つ集計済みCSVは、審査員ごとの
 * 結果CSVではないため必須列がそろわず、取り込み対象外になる。
 */
export function validateResultCsv(text: string): { ok: boolean; missing: string[] } {
  const headers = (parseCsvRaw(text)[0] ?? []).map((h) => h.trim())
  const missing = RESULT_CSV_REQUIRED_HEADERS.filter((h) => !headers.includes(h))
  return { ok: missing.length === 0, missing }
}

/** 審査結果CSVを ResultRow 配列に変換する */
export function parseResultCsv(text: string): ResultRow[] {
  const rows = parseCsv(text)
  const out: ResultRow[] = []
  for (const r of rows) {
    const url = r['投稿URL'] ?? ''
    if (!url) continue
    out.push({
      judge: r['審査員名'] ?? '',
      url,
      userName: r['ユーザー名'] ?? '',
      atId: r['@ID'] ?? '',
      categories: splitCategories(r['カテゴリー']),
      scores: {
        charm: toScore(r['魅力']),
        composition: toScore(r['構図']),
        originality: toScore(r['独創性']),
      },
      comment: r['コメント'] ?? '',
    })
  }
  return out
}

/**
 * 結果行を整理する（読み込み時と取り込み時の両方で使う）。
 * - 審査員名が空で採点もすべて無い行を除く。集計済みCSVを誤って
 *   取り込んだときに残る行（コメントだけが入る）がこれに当たる。
 *   審査員名のあるコメントのみの行や、名前が空でも採点のある行は残す。
 * - 同じ審査員・同じ投稿URLの行は、最後のものだけを残す。
 *   同じファイルを再取り込みしても点数やコメントが二重にならない。
 */
export function cleanResultRows(rows: ResultRow[]): ResultRow[] {
  const byJudgeUrl = new Map<string, ResultRow>()
  for (const r of rows) {
    if (r.judge.trim() === '' && CRITERIA_KEYS.every((k) => r.scores[k] === null)) continue
    byJudgeUrl.set(`${r.judge}\u0000${r.url}`, r)
  }
  return [...byJudgeUrl.values()]
}

/** エントリー群からカテゴリー一覧（出現順）を得る */
export function collectCategories(items: { categories: string[] }[]): string[] {
  const list: string[] = []
  for (const it of items) {
    for (const c of it.categories) {
      if (!list.includes(c)) list.push(c)
    }
  }
  return list
}

/** 項目ごとの集計 */
export interface CriterionAggregate {
  sum: number
  /** その項目を採点した審査員の人数 */
  count: number
  /** 平均（小数1桁まで。未採点の場合は null） */
  avg: number | null
}

/** 1投稿分の総合集計 */
export interface CombinedEntry {
  url: string
  userName: string
  atId: string
  categories: string[]
  perCriterion: Record<CriterionKey, CriterionAggregate>
  /** 3項目すべての合計 */
  totalSum: number
  /** その投稿を採点した審査員の人数（1項目でも採点していれば数える） */
  judgeCount: number
  /** 合計 ÷ 採点した審査員の人数（小数1桁まで。未採点の場合は null） */
  totalAvg: number | null
  /** コメントを記入した審査員とコメント本文（記入があるもののみ） */
  comments: { judge: string; comment: string }[]
}

const round1 = (n: number) => Math.round(n * 10) / 10

/** 審査結果CSVの行群を、投稿URL単位の総合集計にまとめる */
export function combineResults(rows: ResultRow[]): CombinedEntry[] {
  const byUrl = new Map<string, ResultRow[]>()
  for (const r of rows) {
    const arr = byUrl.get(r.url) ?? []
    arr.push(r)
    byUrl.set(r.url, arr)
  }
  const combined: CombinedEntry[] = []
  for (const [url, group] of byUrl) {
    const first = group[0]
    const perCriterion = {} as Record<CriterionKey, CriterionAggregate>
    let totalSum = 0
    for (const key of CRITERIA_KEYS) {
      const values = group
        .map((g) => g.scores[key])
        .filter((v): v is number => v !== null)
      const sum = values.reduce((a, b) => a + b, 0)
      perCriterion[key] = {
        sum,
        count: values.length,
        avg: values.length > 0 ? round1(sum / values.length) : null,
      }
      totalSum += sum
    }
    const judges = new Set(
      group
        .filter((g) => CRITERIA_KEYS.some((k) => g.scores[k] !== null))
        .map((g) => g.judge),
    )
    const judgeCount = judges.size
    combined.push({
      url,
      userName: first.userName,
      atId: first.atId,
      categories: first.categories,
      perCriterion,
      totalSum,
      judgeCount,
      totalAvg: judgeCount > 0 ? round1(totalSum / judgeCount) : null,
      /* 同じ審査員の同じコメントは1回だけ表示する */
      comments: [
        ...new Map(
          group
            .filter((g) => g.comment.trim() !== '')
            .map((g) => [`${g.judge}\u0000${g.comment}`, { judge: g.judge, comment: g.comment }]),
        ).values(),
      ],
    })
  }
  return combined
}

export type SortKey = CriterionKey | 'total'
export type SortDir = 'asc' | 'desc'

/** 総合結果の並び替えキーの値 */
export function sortValue(entry: CombinedEntry, key: SortKey): number {
  return key === 'total' ? entry.totalSum : entry.perCriterion[key].sum
}
