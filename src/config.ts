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

/** 集会の基本情報。開催日は固定ではないため、次回日付の自動計算は行いません。 */
export const GATHERING = {
  frequency: '月に一回',
  startTime: '22:00',
  hashtag: '#レピちゃん集会',
} as const

/**
 * 次回開催の日時です。開催のたびに、この1か所だけを書き換えてください。
 * date は「2026.12.12」のように年月日をドット区切りで記載します（曜日は自動で表示されます）。
 * 次回が未定の場合は date を空欄（''）にすると、「月に一回」の表示に戻ります。
 */
export const NEXT_GATHERING = {
  date: '2026.12.12',
  time: '22:00',
}

/** BOOTH — レピ Repi */
export const BOOTH_URL = 'https://booth.pm/ja/items/9016663'

/** VRChatグループ（集会への参加先） */
export const VRCHAT_GROUP_URL = 'https://vrc.group/REPI.9762'

/** X — 推奨ハッシュタグ「#レピちゃん集会」の検索 */
export const X_HASHTAG_URL =
  'https://x.com/search?q=%23%E3%83%AC%E3%83%94%E3%81%A1%E3%82%83%E3%82%93%E9%9B%86%E4%BC%9A&src=hashtag_click'

/** Discord */
export const DISCORD_URL = 'https://discord.gg/S93mVvz9h4'
