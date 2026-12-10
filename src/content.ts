/**
 * サイトの文言・記録データ。未確認の開催履歴やテーマは掲載しない。
 */

export const REPI_CHIBI = {
  src: 'assets/repi-chibi.webp',
  alt: '黒いロングヘアに猫耳、星の髪飾りと赤いリボン、黒いゴシック調ドレスのレピちゃんのちびイラスト。肉球の看板を持っている',
}

export interface MemoryAlbum {
  /** 開催日（例: '2026.12.12'） */
  date: string
  /** その回の題名（例: '第1回 レピちゃん集会'） */
  title: string
  /** その回の写真を格納したGoogle Driveフォルダの共有URL */
  driveUrl: string
}

/**
 * MEMORIES — 集会での思い出。
 * 各開催ごとに写真をGoogle Driveへ格納し、そのフォルダの共有URLを1件ずつ追加してください。
 * 新しい開催が上になるよう、配列の先頭へ追加することを推奨します。
 * 追加例（実際の日付・題名・URLに置き換えてください）:
 * { date: '2026.12.12', title: '第1回 レピちゃん集会', driveUrl: 'https://drive.google.com/drive/folders/フォルダID' },
 * 現在は未登録のため、サイト上では「思い出の写真は準備中です」と表示されます。
 */
export const MEMORIES: MemoryAlbum[] = []
