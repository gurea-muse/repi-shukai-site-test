import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Download,
  ExternalLink,
  FileUp,
  RotateCcw,
  Trophy,
} from 'lucide-react'
import { downloadTextFile, toCsv } from '../lib/csv'
import {
  CRITERIA_KEYS,
  CRITERION_LABELS,
  cleanResultRows,
  collectCategories,
  combineResults,
  emptyScoreSet,
  parseEntriesCsv,
  parseResultCsv,
  resultCsvFilename,
  sortValue,
  validateResultCsv,
} from '../lib/judging'
import type { Entry, ResultRow, ScoreSet, SortDir, SortKey } from '../lib/judging'

/* localStorage の保存キー（データはブラウザ内のみに保存し、外部へ送信しません） */
const LS_JUDGE_NAME = 'repi-judging-judge-name'
const LS_ENTRIES = 'repi-judging-entries'
const LS_SCORES = 'repi-judging-scores'
const LS_COMMENTS = 'repi-judging-comments'
const LS_RESULTS = 'repi-judging-results'

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

/*
 * 旧版で保存されたデータ（コメント欄の追加前など）や形の崩れたデータでも
 * ページ全体が真っ白にならないよう、読み込み時に現在の型へ整える。
 * 欠けた項目は空の値で補い、URL の無い行だけを除く。採点やコメントは保持する。
 */
const asRecord = (v: unknown): Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {}
const asText = (v: unknown): string => (typeof v === 'string' ? v : '')
const asTextList = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
const asScoreSet = (v: unknown): ScoreSet => {
  const r = asRecord(v)
  const out = emptyScoreSet()
  for (const k of CRITERIA_KEYS) {
    const n = r[k]
    out[k] = typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 5 ? n : null
  }
  return out
}

function loadEntries(): Entry[] {
  const raw = loadJson<unknown>(LS_ENTRIES, [])
  if (!Array.isArray(raw)) return []
  return raw
    .map((v) => {
      const r = asRecord(v)
      return {
        url: asText(r.url),
        userName: asText(r.userName),
        atId: asText(r.atId),
        categories: asTextList(r.categories),
      }
    })
    .filter((e) => e.url !== '')
}

function loadResultRows(): ResultRow[] {
  const raw = loadJson<unknown>(LS_RESULTS, [])
  if (!Array.isArray(raw)) return []
  /* 集計済みCSVの残り行や重複行は、再読み込みの時点で自動的に整理される */
  return cleanResultRows(
    raw
      .map((v) => {
        const r = asRecord(v)
        return {
          judge: asText(r.judge),
          url: asText(r.url),
          userName: asText(r.userName),
          atId: asText(r.atId),
          categories: asTextList(r.categories),
          scores: asScoreSet(r.scores),
          comment: asText(r.comment),
        }
      })
      .filter((e) => e.url !== ''),
  )
}

function loadScores(): Record<string, ScoreSet> {
  const raw = asRecord(loadJson<unknown>(LS_SCORES, {}))
  return Object.fromEntries(Object.entries(raw).map(([url, v]) => [url, asScoreSet(v)]))
}

function loadComments(): Record<string, string> {
  const raw = asRecord(loadJson<unknown>(LS_COMMENTS, {}))
  return Object.fromEntries(
    Object.entries(raw).filter(([, v]) => typeof v === 'string'),
  ) as Record<string, string>
}

const RESULT_HEADERS = ['審査員名', '投稿URL', 'ユーザー名', '@ID', 'カテゴリー', '魅力', '構図', '独創性', 'コメント']

function CategoryTabs({
  categories,
  active,
  onChange,
}: {
  categories: string[]
  active: string
  onChange: (c: string) => void
}) {
  return (
    <div className="judge-tabs" role="tablist" aria-label="カテゴリー">
      {['すべて', ...categories].map((c) => (
        <button
          key={c}
          type="button"
          role="tab"
          aria-selected={active === c}
          className={`judge-tab${active === c ? ' is-active' : ''}`}
          onClick={() => onChange(c)}
        >
          {c}
        </button>
      ))}
    </div>
  )
}

function UrlOpenButton({ url }: { url: string }) {
  return (
    <a
      className="url-open-btn"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="投稿を新しいタブで開く"
    >
      <ExternalLink className="icon" aria-hidden="true" /> 投稿URL
    </a>
  )
}

export default function Judging() {
  const [view, setView] = useState<'judging' | 'results'>('judging')
  const [judgeName, setJudgeName] = useState(() => localStorage.getItem(LS_JUDGE_NAME) ?? '')
  const [entries, setEntries] = useState<Entry[]>(loadEntries)
  const [scores, setScores] = useState<Record<string, ScoreSet>>(loadScores)
  const [comments, setComments] = useState<Record<string, string>>(loadComments)
  const [resultRows, setResultRows] = useState<ResultRow[]>(loadResultRows)
  const [category, setCategory] = useState('すべて')
  const [resultCategory, setResultCategory] = useState('すべて')
  const [notice, setNotice] = useState('')
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir } | null>(null)
  const entriesFileRef = useRef<HTMLInputElement>(null)
  const resultsFileRef = useRef<HTMLInputElement>(null)
  const [resetArmed, setResetArmed] = useState(false)
  const resetTimerRef = useRef<number | null>(null)

  useEffect(() => {
    localStorage.setItem(LS_JUDGE_NAME, judgeName)
  }, [judgeName])
  useEffect(() => {
    localStorage.setItem(LS_ENTRIES, JSON.stringify(entries))
  }, [entries])
  useEffect(() => {
    localStorage.setItem(LS_SCORES, JSON.stringify(scores))
  }, [scores])
  useEffect(() => {
    localStorage.setItem(LS_COMMENTS, JSON.stringify(comments))
  }, [comments])
  useEffect(() => {
    localStorage.setItem(LS_RESULTS, JSON.stringify(resultRows))
  }, [resultRows])

  const categories = useMemo(() => collectCategories(entries), [entries])
  const visibleEntries = useMemo(
    () => (category === 'すべて' ? entries : entries.filter((e) => e.categories.includes(category))),
    [entries, category],
  )
  const scoredCount = useMemo(
    () =>
      entries.filter((e) => {
        const s = scores[e.url]
        return s && CRITERIA_KEYS.some((k) => s[k] !== null)
      }).length,
    [entries, scores],
  )

  const combined = useMemo(() => combineResults(resultRows), [resultRows])
  const resultCategories = useMemo(() => collectCategories(combined), [combined])
  const visibleCombined = useMemo(() => {
    const filtered =
      resultCategory === 'すべて'
        ? combined
        : combined.filter((c) => c.categories.includes(resultCategory))
    if (!sort) return filtered
    const sign = sort.dir === 'asc' ? 1 : -1
    return [...filtered].sort((a, b) => sign * (sortValue(a, sort.key) - sortValue(b, sort.key)))
  }, [combined, resultCategory, sort])

  async function onEntriesFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const parsed = parseEntriesCsv(await file.text())
    if (parsed.length === 0) {
      setNotice('応募CSVを読み取れませんでした。ファイルの形式をご確認ください。')
      return
    }
    setEntries(parsed)
    setCategory('すべて')
    setNotice(`応募CSVを取り込みました（${parsed.length}件）。`)
  }

  async function onResultsFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (files.length === 0) return
    let merged = resultRows
    let added = 0
    let importedFiles = 0
    const rejected: string[] = []
    for (const file of files) {
      const text = await file.text()
      /* 集計済みCSVなど、審査員ごとの結果CSVでないものは取り込まない */
      if (!validateResultCsv(text).ok) {
        rejected.push(file.name)
        continue
      }
      importedFiles++
      for (const row of parseResultCsv(text)) {
        added++
        const idx = merged.findIndex((r) => r.judge === row.judge && r.url === row.url)
        merged = idx >= 0 ? merged.map((r, i) => (i === idx ? row : r)) : [...merged, row]
      }
    }
    const rejectedNote =
      rejected.length > 0
        ? `このCSVは取り込めません（${rejected.join('、')}）。審査員ごとの結果CSV（魅力・構図・独創性の列があるもの）を選んでください。集計済みCSVは対象外です。`
        : ''
    if (added === 0) {
      setNotice(rejectedNote || '結果CSVを読み取れませんでした。ファイルの形式をご確認ください。')
      return
    }
    setResultRows(cleanResultRows(merged))
    setNotice(
      `結果CSVを取り込みました（${importedFiles}ファイル）。「総合結果」ボタンから結果を表示できます。${rejectedNote}`,
    )
  }

  function exportResult() {
    const rows = entries.map((en) => {
      const s = scores[en.url] ?? emptyScoreSet()
      return [
        judgeName,
        en.url,
        en.userName,
        en.atId,
        en.categories.join(' / '),
        ...CRITERIA_KEYS.map((k) => (s[k] === null ? '' : String(s[k]))),
        comments[en.url] ?? '',
      ]
    })
    downloadTextFile(resultCsvFilename(judgeName), toCsv(RESULT_HEADERS, rows))
    setNotice('採点結果CSVを出力しました。')
  }

  function clearResetTimer() {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current)
      resetTimerRef.current = null
    }
  }

  /* 確認状態は数秒で自動的に解除します */
  function armReset() {
    clearResetTimer()
    setResetArmed(true)
    resetTimerRef.current = window.setTimeout(() => {
      setResetArmed(false)
      resetTimerRef.current = null
    }, 5000)
  }

  function cancelReset() {
    clearResetTimer()
    setResetArmed(false)
  }

  useEffect(() => clearResetTimer, [])

  /* 審査に関するブラウザ内データをすべて消去し、初期状態に戻します */
  function resetAll() {
    clearResetTimer()
    setResetArmed(false)
    localStorage.removeItem(LS_JUDGE_NAME)
    localStorage.removeItem(LS_ENTRIES)
    localStorage.removeItem(LS_SCORES)
    localStorage.removeItem(LS_COMMENTS)
    localStorage.removeItem(LS_RESULTS)
    setJudgeName('')
    setEntries([])
    setScores({})
    setComments({})
    setResultRows([])
    setCategory('すべて')
    setResultCategory('すべて')
    setSort(null)
    setNotice('審査データをすべてリセットしました。')
  }

  function toggleSort(key: SortKey) {
    setSort((prev) =>
      prev && prev.key === key
        ? { key, dir: prev.dir === 'desc' ? 'asc' : 'desc' }
        : { key, dir: 'desc' },
    )
  }

  if (view === 'results') {
    return (
      <div className="judge">
        <button type="button" className="btn judge-back" onClick={() => setView('judging')}>
          <ArrowLeft className="icon" aria-hidden="true" /> 審査ページに戻る
        </button>
        <h3 className="judge-view-title">総合結果</h3>
        <p className="judge-note">
          各項目は、採点した全審査員の合計点を大きく、平均点を括弧内に小さく表示しています。
          平均点は、その項目を採点した審査員の人数で割った値です。「合計」欄の平均点は、合計点をその投稿を採点した審査員の人数で割った値です。
          コメントが記入されている投稿には、行の下に審査員名とコメントを表示しています。
        </p>
        <CategoryTabs categories={resultCategories} active={resultCategory} onChange={setResultCategory} />
        {visibleCombined.length === 0 ? (
          <p className="judge-empty">表示できる結果がありません。</p>
        ) : (
          <div className="judge-table-wrap">
            <table className="judge-table judge-table-results">
              <thead>
                <tr>
                  <th scope="col">ユーザー名</th>
                  <th scope="col">投稿URL</th>
                  {CRITERIA_KEYS.map((k) => (
                    <th key={k} scope="col" className="judge-num">
                      <button
                        type="button"
                        className={`sort-btn${sort?.key === k ? ' is-active' : ''}`}
                        onClick={() => toggleSort(k)}
                        aria-label={`${CRITERION_LABELS[k]}で並び替え`}
                      >
                        {CRITERION_LABELS[k]}
                        {sort?.key === k &&
                          (sort.dir === 'desc' ? (
                            <ArrowDown className="icon" aria-hidden="true" />
                          ) : (
                            <ArrowUp className="icon" aria-hidden="true" />
                          ))}
                      </button>
                    </th>
                  ))}
                  <th scope="col" className="judge-num">
                    <button
                      type="button"
                      className={`sort-btn${sort?.key === 'total' ? ' is-active' : ''}`}
                      onClick={() => toggleSort('total')}
                      aria-label="合計で並び替え"
                    >
                      合計
                      {sort?.key === 'total' &&
                        (sort.dir === 'desc' ? (
                          <ArrowDown className="icon" aria-hidden="true" />
                        ) : (
                          <ArrowUp className="icon" aria-hidden="true" />
                        ))}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleCombined.map((c) => (
                  <Fragment key={c.url}>
                  <tr>
                    <td>
                      <b>{c.userName}</b>
                      {c.atId && <span className="judge-atid">{c.atId}</span>}
                    </td>
                    <td>
                      <UrlOpenButton url={c.url} />
                    </td>
                    {CRITERIA_KEYS.map((k) => (
                      <td key={k} className="judge-num">
                        {c.perCriterion[k].count > 0 ? (
                          <>
                            <span className="sum-num">{c.perCriterion[k].sum}</span>
                            <span className="avg-num">（{c.perCriterion[k].avg?.toFixed(1)}）</span>
                          </>
                        ) : (
                          <span className="sum-none">—</span>
                        )}
                      </td>
                    ))}
                    <td className="judge-num">
                      {c.judgeCount > 0 ? (
                        <>
                          <span className="sum-num">{c.totalSum}</span>
                          <span className="avg-num">（{c.totalAvg?.toFixed(1)}）</span>
                        </>
                      ) : (
                        <span className="sum-none">—</span>
                      )}
                    </td>
                  </tr>
                  {c.comments.length > 0 && (
                    <tr className="judge-comment-row">
                      <td colSpan={6}>
                        {c.comments.map((cm, i) => (
                          <p key={i} className="judge-comment">
                            <span className="judge-comment-judge">
                              {cm.judge ? `${cm.judge}：` : ''}
                            </span>
                            {cm.comment}
                          </p>
                        ))}
                      </td>
                    </tr>
                  )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="judge">
      <div className="judge-controls">
        <div className="judge-field">
          <label htmlFor="judge-name">審査員名</label>
          <input
            id="judge-name"
            type="text"
            value={judgeName}
            onChange={(e) => setJudgeName(e.target.value)}
            placeholder="審査員名を入力"
            autoComplete="off"
          />
        </div>
        <div className="judge-file-btns">
          <button type="button" className="btn" onClick={() => entriesFileRef.current?.click()}>
            <FileUp className="icon" aria-hidden="true" /> 応募CSVを取り込む
          </button>
          <input
            ref={entriesFileRef}
            type="file"
            accept=".csv,text/csv"
            hidden
            onChange={onEntriesFile}
          />
          <button type="button" className="btn" onClick={() => resultsFileRef.current?.click()}>
            <FileUp className="icon" aria-hidden="true" /> 結果CSVを取り込む
          </button>
          <input
            ref={resultsFileRef}
            type="file"
            accept=".csv,text/csv"
            multiple
            hidden
            onChange={onResultsFiles}
          />
        </div>
      </div>
      <p className="judge-note">
        応募CSVを取り込むと応募一覧を表示します。採点はこのブラウザ内に自動で保存されます。
        採点が終わりましたら「出力」ボタンで結果CSVを保存し、共有してください。
        全員の結果CSVを取り込むと、「総合結果」ボタンを押せるようになります。
      </p>
      {notice && (
        <p className="judge-notice" role="status">
          {notice}
        </p>
      )}

      {entries.length === 0 ? (
        <p className="judge-empty">
          応募CSVはまだ取り込まれていません。「応募CSVを取り込む」からファイルを選択してください。
        </p>
      ) : (
        <>
          <CategoryTabs categories={categories} active={category} onChange={setCategory} />
          <p className="judge-count">
            全{entries.length}件中 {visibleEntries.length}件を表示 ・ 採点済み {scoredCount}件
          </p>
          <div className="judge-table-wrap">
            <table className="judge-table judge-table-scoring">
              <thead>
                <tr>
                  <th scope="col">ユーザー名</th>
                  <th scope="col">投稿URL</th>
                  {CRITERIA_KEYS.map((k) => (
                    <th key={k} scope="col" className="judge-num">
                      {CRITERION_LABELS[k]}
                    </th>
                  ))}
                  <th scope="col">コメント</th>
                </tr>
              </thead>
              <tbody>
                {visibleEntries.map((en) => {
                  const s = scores[en.url] ?? emptyScoreSet()
                  return (
                    <tr key={en.url}>
                      <td>
                        <b>{en.userName}</b>
                        {en.atId && <span className="judge-atid">{en.atId}</span>}
                      </td>
                      <td>
                        <UrlOpenButton url={en.url} />
                      </td>
                      {CRITERIA_KEYS.map((k) => (
                        <td key={k} className="judge-num">
                          <select
                            className="score-select"
                            aria-label={`${en.userName} の${CRITERION_LABELS[k]}`}
                            value={s[k] === null ? '' : String(s[k])}
                            onChange={(e) => {
                              const v = e.target.value
                              setScores((prev) => ({
                                ...prev,
                                [en.url]: {
                                  ...(prev[en.url] ?? emptyScoreSet()),
                                  [k]: v === '' ? null : Number(v),
                                },
                              }))
                            }}
                          >
                            <option value="">未採点</option>
                            {[1, 2, 3, 4, 5].map((n) => (
                              <option key={n} value={n}>
                                {n}
                              </option>
                            ))}
                          </select>
                        </td>
                      ))}
                      <td>
                        <input
                          type="text"
                          className="comment-input"
                          aria-label={`${en.userName} のコメント`}
                          value={comments[en.url] ?? ''}
                          onChange={(e) =>
                            setComments((prev) => ({ ...prev, [en.url]: e.target.value }))
                          }
                          placeholder="コメントを入力"
                          autoComplete="off"
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="judge-actions">
        <button type="button" className="btn" onClick={exportResult} disabled={entries.length === 0}>
          <Download className="icon" aria-hidden="true" /> 出力
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setView('results')}
          disabled={resultRows.length === 0}
          aria-disabled={resultRows.length === 0}
        >
          <Trophy className="icon" aria-hidden="true" /> 総合結果
        </button>
      </div>
      {resultRows.length === 0 && (
        <p className="judge-actions-note">
          「総合結果」は、結果CSVを取り込むと押せるようになります。
        </p>
      )}

      <div className="judge-reset">
        <h4 className="judge-reset-title">審査データのリセット</h4>
        <p className="judge-reset-note">
          取り込んだ応募一覧、採点内容、コメント、審査員名、取り込んだ結果CSVをすべて消去し、初期状態に戻します。この操作は取り消せません。
        </p>
        {resetArmed ? (
          <div className="judge-reset-btns">
            <span className="judge-reset-confirm-label">本当にリセットしますか？</span>
            <button type="button" className="btn btn-danger" onClick={resetAll}>
              リセットする
            </button>
            <button type="button" className="btn" onClick={cancelReset}>
              キャンセル
            </button>
          </div>
        ) : (
          <div className="judge-reset-btns">
            <button type="button" className="btn judge-reset-btn" onClick={armReset}>
              <RotateCcw className="icon" aria-hidden="true" /> オールリセット
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
