import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  Ban,
  Calendar,
  Camera,
  Check,
  Copy,
  Gift,
  Hash,
  ListChecks,
  Mail,
  Trophy,
} from 'lucide-react'

/**
 * レピちゃんフォトコン特設ページ。
 * 文言は「レピちゃんフォトコン_ルール.txt」の原文に忠実に掲載しています。
 * 条件を変える場合は、原文とこのファイルをあわせて直してください。
 * ヘッダー写真は src/photos/photocon/ に置いた場合のみ表示され、無い場合は文字だけのヘッダーになります。
 */

/**
 * 特設ページのヘッダー写真は src/photos/photocon/ に置くだけで、ビルド時に自動検出されます。
 * 集会ページ用（src/photos/header/）とは別のフォルダです。
 * 01.jpg、02.jpg、03.jpg のようなファイル名にすると、その順番で表示されます。
 * 拡張子は jpg / jpeg / png / webp / avif / gif に対応し、大文字・小文字は問いません。
 */
const photoconPhotoModules = import.meta.glob<string>(
  '../photos/photocon/*.{[jJ][pP][gG],[jJ][pP][eE][gG],[pP][nN][gG],[wW][eE][bB][pP],[aA][vV][iI][fF],[gG][iI][fF]}',
  { eager: true, query: '?url', import: 'default' },
)

const PHOTOCON_PHOTOS = Object.entries(photoconPhotoModules)
  .sort(([pathA], [pathB]) => {
    const fileNameA = pathA.split('/').pop() ?? pathA
    const fileNameB = pathB.split('/').pop() ?? pathB
    return fileNameA.localeCompare(fileNameB, 'ja', { numeric: true, sensitivity: 'base' })
  })
  .map(([, src]) => src)

const HASHTAGS = [
  {
    division: '最優秀賞',
    tag: '#レピちゃんフォトコン',
    searchUrl:
      'https://x.com/search?q=%23%E3%83%AC%E3%83%94%E3%81%A1%E3%82%83%E3%82%93%E3%83%95%E3%82%A9%E3%83%88%E3%82%B3%E3%83%B3&src=hashtag_click',
  },
  {
    division: 'サンプル、デフォルト改変賞（仮名称）',
    tag: '#でふぉレピちゃんフォトコン',
    searchUrl:
      'https://x.com/search?q=%23%E3%81%A7%E3%81%B5%E3%81%89%E3%83%AC%E3%83%94%E3%81%A1%E3%82%83%E3%82%93%E3%83%95%E3%82%A9%E3%83%88%E3%82%B3%E3%83%B3&src=hashtag_click',
  },
] as const

function HashtagRow({ division, tag, searchUrl }: (typeof HASHTAGS)[number]) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(tag)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="pc-tag-row">
      <p className="pc-tag-division">{division}</p>
      <p className="pc-tag">{tag}</p>
      <div className="pc-tag-actions">
        <button type="button" className="pc-tag-btn" onClick={copy}>
          {copied ? (
            <Check className="icon" aria-hidden="true" />
          ) : (
            <Copy className="icon" aria-hidden="true" />
          )}
          {copied ? 'コピーしました' : 'コピー'}
        </button>
        <a className="pc-tag-btn" href={searchUrl} target="_blank" rel="noreferrer">
          Xで見る
          <ArrowUpRight className="icon" aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}

export default function Photocon() {
  const [photoIdx, setPhotoIdx] = useState(0)
  const [reduceMotion, setReduceMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  // 動きを減らす設定では、ヘッダー写真を1枚目で静止させる
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      setReduceMotion(media.matches)
      if (media.matches) setPhotoIdx(0)
    }
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  // ヘッダー写真: 約5秒ごとに切り替える。タブが見えていない間は進めない
  useEffect(() => {
    if (reduceMotion || PHOTOCON_PHOTOS.length < 2) return
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setPhotoIdx((index) => (index + 1) % PHOTOCON_PHOTOS.length)
      }
    }, 5000)
    return () => window.clearInterval(timer)
  }, [reduceMotion])

  const activePhotoIdx = reduceMotion ? 0 : photoIdx

  return (
    <>
      {/* HEADER */}
      <header className={`pc-hero${PHOTOCON_PHOTOS.length > 0 ? ' has-photos' : ''}`}>
        {PHOTOCON_PHOTOS.length > 0 && (
          <>
            <div className="hero-photos">
              {PHOTOCON_PHOTOS.map((src, index) => (
                <img
                  key={src}
                  className={`hero-photo${index === activePhotoIdx ? ' is-active' : ''}`}
                  src={src}
                  alt={index === activePhotoIdx ? 'レピちゃんフォトコンの写真' : ''}
                  aria-hidden={index !== activePhotoIdx}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                />
              ))}
            </div>
            <div className="hero-photo-overlay" aria-hidden="true"></div>
          </>
        )}
        <div className="pc-top">
          <span className="brand">
            <span className="dot" aria-hidden="true"></span>REPI GATHERING
          </span>
          <a className="pc-back" href="../">
            <ArrowLeft className="icon" aria-hidden="true" />
            レピちゃん集会 トップへ
          </a>
        </div>
        <div className="wrap pc-hero-body">
          <p className="pc-kicker">
            <Camera className="icon" aria-hidden="true" />
            PHOTO CONTEST — 特設ページ
          </p>
          <h1 className="pc-title">レピちゃんフォトコン</h1>
          <p className="pc-period">
            <Calendar className="icon" aria-hidden="true" />
            応募期間 <b>2026.12.12（土）〜12.25（金）23:59</b>
          </p>
          <p className="pc-period-full">2026年12月12日（土）〜12月25日（金）23:59</p>
        </div>
        {PHOTOCON_PHOTOS.length > 0 && (
          <div className="hero-photo-status pc-photo-status" aria-hidden="true">
            <span>
              PHOTO {String(activePhotoIdx + 1).padStart(2, '0')} /{' '}
              {String(PHOTOCON_PHOTOS.length).padStart(2, '0')}
            </span>
            {PHOTOCON_PHOTOS.length > 1 && (
              <span className="hero-photo-bars">
                {PHOTOCON_PHOTOS.map((src, index) => (
                  <span
                    key={src}
                    className={index === activePhotoIdx ? 'is-active' : undefined}
                  ></span>
                ))}
              </span>
            )}
          </div>
        )}
      </header>

      <main className="wrap pc-main">
        {/* 応募方法 */}
        <section className="pc-sec">
          <p className="sec-label"><b>01</b> HOW TO ENTER — 応募方法</p>
          <h2 className="sec-h pc-h"><Hash className="icon" aria-hidden="true" />応募方法</h2>
          <p className="pc-text">
            期間内に、応募する部門のハッシュタグをつけてX（旧Twitter）にご投稿ください。
          </p>
          <div className="pc-tags">
            {HASHTAGS.map((h) => (
              <HashtagRow key={h.tag} {...h} />
            ))}
          </div>
          <ul className="pc-notes">
            <li>※1投稿に両方のハッシュタグをつけることはできません。両方ついている場合は無効となります。</li>
            <li>※同じ写真を両部門へ応募することもできません。</li>
            <li>※非公開アカウントからの投稿は対象外となります。受賞作品の発表まで、投稿を削除しないようお願いいたします。</li>
          </ul>
        </section>

        {/* 賞 */}
        <section className="pc-sec">
          <p className="sec-label"><b>02</b> PRIZES — 賞</p>
          <h2 className="sec-h pc-h"><Trophy className="icon" aria-hidden="true" />賞</h2>
          <div className="pc-prizes">
            <div className="pc-prize">
              <p className="pc-prize-name">最優秀賞<span className="pc-prize-count">1作品</span></p>
              <p className="pc-prize-gift">
                <Gift className="icon" aria-hidden="true" />
                BOOTHにて合計<b>2,000円以内</b>のギフト
              </p>
              <p className="pc-text">（レピ対応商品のみ・複数点可・ギフトコード譲渡可）</p>
            </div>
            <div className="pc-prize">
              <p className="pc-prize-name">
                サンプル、デフォルト改変賞（仮名称）<span className="pc-prize-count">1作品</span>
              </p>
              <p className="pc-text">
                （治癒様よりアップロードされているサンプルアバターまたはご自身でアップロードした未改変のアバターでのみ参加可能です。
                アバターへの追加は一切行わず、カメラギミック等も使用不可、VRChat標準カメラのみとなります。）
              </p>
              <p className="pc-prize-gift">
                <Gift className="icon" aria-hidden="true" />
                BOOTHにて合計<b>1,000円以内</b>のギフト
              </p>
              <p className="pc-text">（レピ対応商品のみ・複数点可・ギフトコード譲渡可）</p>
            </div>
          </div>
          <div className="pc-caution">
            <p className="pc-caution-title">※BOOTHギフトに関する留意事項</p>
            <p className="pc-text">
              SHOP様の規約により、ギフト禁止になっているものに関してはお送りすることができませんので、予めご了承ください。
              <br />
              上限金額を超えた分の自己負担はできません。希望商品のURLは、受賞のご連絡の際にお知らせいただきます。
            </p>
          </div>
        </section>

        {/* 連絡・発表 */}
        <section className="pc-sec">
          <p className="sec-label"><b>03</b> SCHEDULE — ご連絡と発表</p>
          <h2 className="sec-h pc-h"><Calendar className="icon" aria-hidden="true" />ご連絡と発表</h2>
          <div className="pc-rows">
            <div className="pc-row">
              <p className="pc-row-date">2027.01.10 〜 01.13</p>
              <div>
                <p className="pc-text">
                  2027年1月10日〜1月13日：受賞候補様にご連絡いたします。
                  <br />
                  レピちゃん集会公式XアカウントよりDM宛にご連絡いたします。
                  <br />
                  @RepiChanShukai からの連絡を受け取れる設定にしていただけますと幸いです。
                </p>
                <p className="pc-note-line">
                  ※1月14日23:59までにご返信いただけない場合、受賞を取り消させていただく場合がございます。
                </p>
              </div>
            </div>
            <div className="pc-row">
              <p className="pc-row-date">2027.01.16</p>
              <div>
                <p className="pc-text">
                  2027年1月16日：受賞作品発表予定日
                  <br />
                  都合により日程がずれる可能性もございます。
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 禁止事項 */}
        <section className="pc-sec">
          <p className="sec-label"><b>04</b> PROHIBITED — 禁止事項</p>
          <h2 className="sec-h pc-h"><Ban className="icon" aria-hidden="true" />禁止事項</h2>
          <ul className="pc-list">
            <li>MMDワールドやUnityでの撮影</li>
            <li>AIを使用した写真の加工</li>
            <li>NSFW及び暴力的な表現</li>
          </ul>
          <p className="pc-note-line">※色調補正、トリミングは可能です。</p>
        </section>

        {/* ルール */}
        <section className="pc-sec">
          <p className="sec-label"><b>05</b> RULES — ルール</p>
          <h2 className="sec-h pc-h"><ListChecks className="icon" aria-hidden="true" />ルール</h2>
          <ul className="pc-list">
            <li>投稿作品には主な被写体として「レピ」が映っている必要があります。</li>
            <li>ご自身で撮影した写真に限ります。</li>
            <li>1作品に映る被写体の人数制限はありません。（映っている全員の掲載許可を取ってください）</li>
            <li>一人当たりの応募可能数は、各部門2作品まで、合計4作品までとなります。</li>
            <li>1投稿における写真枚数に制限はありません。1投稿単位で作品とみなします。</li>
            <li>
              受賞作品は、投稿者名を添えたうえで、レピちゃん集会公式Xや集会内スライド、集会webサイトに使用させていただく可能性がございますので、予めご了承ください。
            </li>
          </ul>
        </section>

        {/* お問い合わせ */}
        <section className="pc-sec">
          <p className="sec-label"><b>06</b> CONTACT — お問い合わせ</p>
          <h2 className="sec-h pc-h"><Mail className="icon" aria-hidden="true" />お問い合わせ</h2>
          <p className="pc-text">
            レピちゃん集会公式XのDM、もしくは集会公式discord内にあるお問い合わせよりチケットを発行してご連絡ください。
          </p>
          <p className="pc-return">
            <a className="pc-back" href="../">
              <ArrowLeft className="icon" aria-hidden="true" />
              レピちゃん集会 トップへ戻る
            </a>
          </p>
        </section>
      </main>

      <footer>
        <div className="f-grid">
          <p className="note">
            本サイトは、オリジナル3Dモデル「レピ Repi」の非公式ファン集会ページです。
            <br />
            アバター製作者様の公式サイトではありません
          </p>
          <p className="copy">
            © 2026 レピちゃん集会. All rights reserved.
            <br />
            アバター「レピ REPi」の著作権は治癒様に帰属します。
          </p>
        </div>
      </footer>
    </>
  )
}
