/**
 * サイトの文言・記録データ。未確認の開催履歴やテーマは掲載しない。
 */

export interface MemoryAlbum {
  /** 開催日（例: '2026.12.12'）。未確認の場合は省略してよい */
  date?: string
  /** その回の題名（例: '第一回'） */
  title: string
  /** その回の写真を格納したGoogle Driveフォルダの共有URL */
  driveUrl: string
}

/**
 * MEMORIES — 集会での思い出。
 * 各開催ごとに写真をGoogle Driveへ格納し、そのフォルダの共有URLを1件ずつ追加してください。
 * 日付は確認できている場合のみ date に入れてください（省略すると題名のみ表示されます）。
 * 現在は第一回・第二回の2件を登録しています（日付は未確認のため省略）。
 */
export const MEMORIES: MemoryAlbum[] = [
  {
    title: '第一回',
    driveUrl: 'https://drive.google.com/drive/folders/1yvhrDh_q_sYRbBr1vx02h5xTCU5K0L1e?usp=drive_link',
  },
  {
    title: '第二回',
    driveUrl: 'https://drive.google.com/drive/folders/1ppHNoF6RGx4dKZUgvAN2jrB8gErcY8sz?usp=drive_link',
  },
]
