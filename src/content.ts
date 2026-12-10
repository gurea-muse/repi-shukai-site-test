/**
 * サイトの文言・記録データ。未確認の開催履歴やテーマは掲載しない。
 * 文言を変えるときはここだけを直せばよい。
 */

export interface Visual {
  src: string
  alt: string
  cap: string
}

export const VISUALS: Visual[] = [
  {
    src: 'assets/visual-island.webp',
    alt: '三日月の下、提灯の灯る浮島に猫耳のシルエットたちが輪になって座るイラスト',
    cap: '集会ワールドのイメージ — 月夜の浮島',
  },
  {
    src: 'assets/visual-stage.webp',
    alt: '円形のステージが通路でつながった集会場のイラスト。猫耳の小さなシルエットたちが集まっている',
    cap: '集会ワールドのイメージ — 円形ステージの広場',
  },
]

export const REPI_CHIBI = {
  src: 'assets/repi-chibi.webp',
  alt: '黒いロングヘアに猫耳、星の髪飾りと赤いリボン、黒いゴシック調ドレスのレピちゃんのちびイラスト。肉球の看板を持っている',
}

/** SCHEDULE 各回のメモ（次回から6回分、順番に使う。未確定のテーマは記載しない） */
export const SCHEDULE_NOTES = [
  '次回の定例集会です。参加方法などの詳細は、確定次第このページでお知らせします。',
  '定例集会の予定です。詳細は、確定次第このページでお知らせします。',
  '定例集会の予定です。詳細は、確定次第このページでお知らせします。',
  '定例集会の予定です。詳細は、確定次第このページでお知らせします。',
  '定例集会の予定です。詳細は、確定次第このページでお知らせします。',
  '定例集会の予定です。詳細は、確定次第このページでお知らせします。',
]

export interface Memory {
  title: string
  date: string
  note: string
}

/**
 * MEMORIES — 実際に開催され、内容を確認できる集会の記録だけを記載する。
 * 現在は未登録のため、サイト上では準備中の表示になる。
 */
export const MEMORIES: Memory[] = []
