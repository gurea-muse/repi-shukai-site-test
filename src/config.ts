/**
 * レピちゃん集会サイトの設定ファイル。
 * テスト環境のため、集会ページには開発サイトと同じ合言葉の門を戻しています。
 */

/** テスト環境用：集会ページの合言葉（開発サイトと同じ。目隠しであり本物のセキュリティではない） */
export const SITE_PASSWORD = 'repi2026'

/** sessionStorage に「開錠済み」を記録するキー */
export const GATE_SESSION_KEY = 'repi-gate-unlocked'

/**
 * スタッフ専用ページ（/staff-repi/）の合言葉。
 * 変更する場合はここだけを変えれば OK。
 * ※これも目隠しであって本物のセキュリティではない（平文でコード内に含まれる）。
 */
export const STAFF_PASSWORD = 'repi-staff-2026'

/** スタッフページ用 sessionStorage キー */
export const STAFF_GATE_SESSION_KEY = 'repi-staff-gate-unlocked'

/** レピちゃんフォトコンの開催回（審査結果CSVのファイル名に使う） */
export const PHOTO_CONTEST_ROUND_LABEL = '第1回'

/** レピちゃんフォトコンの応募ハッシュタグ */
export const PHOTO_CONTEST_HASHTAG = '#レピちゃんフォトコン'

/** X ハッシュタグ検索（応募投稿の収集用） */
export const PHOTO_CONTEST_X_SEARCH_URL =
  'https://x.com/search?q=%23%E3%83%AC%E3%83%94%E3%81%A1%E3%82%83%E3%82%93%E3%83%95%E3%82%A9%E3%83%88%E3%82%B3%E3%83%B3'

/**
 * フォトコン審査シート（Google Sheets）の URL。
 * 未確定のため空欄。URL が決まったらここに入力すると、
 * スタッフページのリンク集が自動でリンク化される。
 */
export const JUDGING_SHEET_URL = ''

/** 集会のルール */
export const GATHERING = {
  /** 毎月第2土曜日 */
  weekday: 6, // 0=日 … 6=土
  weekOfMonth: 2,
  startHour: 22,
  endHour: 23,
  timezone: 'Asia/Tokyo',
  place: 'VRChat',
  hashtag: '#Repi3D',
} as const

/** BOOTH — レピ Repi（元のサイトと同じリンク） */
export const BOOTH_URL = 'https://booth.pm/ja/items/9016663'

/**
 * VRChat グループの URL は未確認のため載せない。
 * 識別子（グループ名）だけ表示する。
 */
export const VRCHAT_GROUP_NAME = 'Group REPI.9762'
