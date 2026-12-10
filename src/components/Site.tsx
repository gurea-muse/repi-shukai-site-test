import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Camera,
  Clock,
  Hash,
  MapPin,
  MessageCircle,
  ShoppingBag,
  Users,
} from 'lucide-react'
import { BOOTH_URL, DISCORD_URL, GATHERING, NEXT_GATHERING, VRCHAT_GROUP_URL, X_HASHTAG_URL } from '../config'
import { MEMORIES } from '../content'

const CATCH_TEXT = '治癒様より販売されているアバター「レピ」ちゃんの集会グループです。'

/**
 * ヘッダー写真は src/photos/header/ に置くだけで、ビルド時に自動検出されます。
 * 01.jpg、02.jpg、03.jpg のようなファイル名にすると、その順番で表示されます。
 * 拡張子は jpg / jpeg / png / webp / avif / gif に対応し、大文字・小文字は問いません。
 */
const headerPhotoModules = import.meta.glob<string>(
  '../photos/header/*.{[jJ][pP][gG],[jJ][pP][eE][gG],[pP][nN][gG],[wW][eE][bB][pP],[aA][vV][iI][fF],[gG][iI][fF]}',
  { eager: true, query: '?url', import: 'default' },
)

const HEADER_PHOTOS = Object.entries(headerPhotoModules)
  .sort(([pathA], [pathB]) => {
    const fileNameA = pathA.split('/').pop() ?? pathA
    const fileNameB = pathB.split('/').pop() ?? pathB
    return fileNameA.localeCompare(fileNameB, 'ja', { numeric: true, sensitivity: 'base' })
  })
  .map(([, src]) => src)


/**
 * 次回開催日の表示用文字列（例: 2026.12.12（土））を組み立てます。
 * 日付はUTCとして解釈するため、閲覧者のタイムゾーンにより曜日がずれることはありません。
 * 未設定または不正な日付の場合は null を返し、「月に一回」の表示に切り替えます。
 */
function nextGatheringLabel(): string | null {
  const m = NEXT_GATHERING.date.trim().match(/^(\d{4})[.\-](\d{1,2})[.\-](\d{1,2})$/)
  if (!m) return null
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const date = new Date(Date.UTC(year, month - 1, day))
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null
  }
  const weekday = ['日', '月', '火', '水', '木', '金', '土'][date.getUTCDay()]
  return `${year}.${String(month).padStart(2, '0')}.${String(day).padStart(2, '0')}（${weekday}）`
}

const NEXT_GATHERING_LABEL = nextGatheringLabel()
const NEXT_GATHERING_TIME = NEXT_GATHERING.time.trim() || GATHERING.startTime
// リンク欄の上の帯も、ヘッダーと同じ NEXT_GATHERING 設定から次回開催を表示します
const MARQUEE_TEXT = NEXT_GATHERING_LABEL
  ? `次回開催 ${NEXT_GATHERING_LABEL} ${NEXT_GATHERING_TIME}から`
  : `${GATHERING.frequency} ${GATHERING.startTime}から`

export default function Site() {
  const [headerPhotoIdx, setHeaderPhotoIdx] = useState(0)
  const [reduceMotion, setReduceMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const heroTitleRef = useRef<HTMLHeadingElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const catchRef = useRef<HTMLParagraphElement>(null)

  // 動きを減らす設定では、ヘッダー写真を1枚目で静止させる
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      setReduceMotion(media.matches)
      if (media.matches) setHeaderPhotoIdx(0)
    }
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  // ヘッダー写真: 約5秒ごとに切り替える。タブが見えていない間は進めない
  useEffect(() => {
    if (reduceMotion || HEADER_PHOTOS.length < 2) return
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setHeaderPhotoIdx((index) => (index + 1) % HEADER_PHOTOS.length)
      }
    }, 5000)
    return () => window.clearInterval(timer)
  }, [reduceMotion])

  // ヒーロータイトル: スクロールで横に流れる
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    let ticking = false
    const update = () => {
      const y = window.scrollY || window.pageYOffset || 0
      const hero = heroRef.current
      const limit = hero ? hero.offsetHeight * 1.2 : window.innerHeight
      if (heroTitleRef.current && y <= limit) {
        heroTitleRef.current.style.transform = `translateX(${-y * 0.45}px)`
      }
      ticking = false
    }
    const onScroll = () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    update()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // キャッチフレーズ: 1文字ずつ現れる
  useEffect(() => {
    const el = catchRef.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      el.classList.add('play')
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add('play')
            io.disconnect()
          }
        })
      },
      { threshold: 0.15 },
    )
    io.observe(el)
    const t = window.setTimeout(() => el.classList.add('play'), 1400)
    return () => {
      io.disconnect()
      window.clearTimeout(t)
    }
  }, [])

  // 行のフェードイン
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const rows = document.querySelectorAll('.rv')
    if (reduce || !('IntersectionObserver' in window)) {
      rows.forEach((el) => el.classList.add('in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const target = e.target as HTMLElement
            const sib = Array.prototype.indexOf.call(target.parentNode?.children ?? [], target)
            target.style.animationDelay = `${Math.min(sib * 60, 300)}ms`
            target.classList.add('in')
            io.unobserve(target)
          }
        })
      },
      { threshold: 0.05, rootMargin: '0px 0px 12% 0px' },
    )
    rows.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const activeHeaderPhotoIdx = reduceMotion ? 0 : headerPhotoIdx

  return (
    <>
      {/* HERO */}
      <header className={`hero${HEADER_PHOTOS.length > 0 ? ' has-photos' : ''}`} ref={heroRef}>
        {HEADER_PHOTOS.length > 0 && (
          <>
            <div className="hero-photos">
              {HEADER_PHOTOS.map((src, index) => (
                <img
                  key={src}
                  className={`hero-photo${index === activeHeaderPhotoIdx ? ' is-active' : ''}`}
                  src={src}
                  alt={index === activeHeaderPhotoIdx ? 'レピちゃん集会の写真' : ''}
                  aria-hidden={index !== activeHeaderPhotoIdx}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                />
              ))}
            </div>
            <div className="hero-photo-overlay" aria-hidden="true"></div>
          </>
        )}
        <div className="hero-top">
          <span className="brand">
            <span className="dot" aria-hidden="true"></span>REPI GATHERING
          </span>
          <nav aria-label="ページ内リンク">
            <a href="#about">ABOUT</a>
            <a href="#memories">MEMORIES</a>
            <a href="#link">LINK</a>
          </nav>
        </div>
        <div className="hero-meta">
          <p className="en">VRCHAT FAN GATHERING — {GATHERING.hashtag}</p>
          <p className="next">
            <Calendar className="icon" aria-hidden="true" />
            {NEXT_GATHERING_LABEL ? (
              <>NEXT — <b>次回開催 {NEXT_GATHERING_LABEL} {NEXT_GATHERING_TIME}から</b></>
            ) : (
              <>MONTHLY — <b>月に一回 {GATHERING.startTime}から</b></>
            )}
          </p>
        </div>
        <p className="hero-side" aria-hidden="true">
          MONTHLY — 22:00 JST
        </p>
        <h1 className="hero-title" aria-label="レピちゃん集会" ref={heroTitleRef}>
          レピちゃん集会
        </h1>
        {HEADER_PHOTOS.length > 0 && (
          <div className="hero-photo-status" aria-hidden="true">
            <span>
              PHOTO {String(activeHeaderPhotoIdx + 1).padStart(2, '0')} /{' '}
              {String(HEADER_PHOTOS.length).padStart(2, '0')}
            </span>
            {HEADER_PHOTOS.length > 1 && (
              <span className="hero-photo-bars">
                {HEADER_PHOTOS.map((src, index) => (
                  <span
                    key={src}
                    className={index === activeHeaderPhotoIdx ? 'is-active' : undefined}
                  ></span>
                ))}
              </span>
            )}
          </div>
        )}
      </header>

      {/* SPEC STRIP */}
      <div className="wrap">
        <div className="spec" role="list" aria-label="集会の基本情報">
          <div role="listitem">
            <p className="k"><Calendar className="icon" aria-hidden="true" />DATE / {NEXT_GATHERING_LABEL ? '次回開催' : '開催'}</p>
            <p className="v">{NEXT_GATHERING_LABEL ? <span className="mono">{NEXT_GATHERING_LABEL}</span> : '月に一回'}</p>
          </div>
          <div role="listitem">
            <p className="k"><Clock className="icon" aria-hidden="true" />TIME / 時間</p>
            <p className="v"><span className="mono">{NEXT_GATHERING_LABEL ? NEXT_GATHERING_TIME : GATHERING.startTime}</span>から</p>
          </div>
          <div role="listitem">
            <p className="k"><MapPin className="icon" aria-hidden="true" />PLACE / 場所</p>
            <p className="v">
              <a className="spec-link" href={VRCHAT_GROUP_URL} target="_blank" rel="noreferrer">
                集会に参加！<ArrowUpRight className="icon" aria-hidden="true" />
              </a>
            </p>
          </div>
          <div role="listitem">
            <p className="k"><Hash className="icon" aria-hidden="true" />HASHTAG</p>
            <p className="v">{GATHERING.hashtag}</p>
          </div>
        </div>
        {/* フォトコン特設ページへの導線（相対リンクのため、任意のリポジトリ名配下でも動作します） */}
        <a className="pc-banner" href="./photocon/">
          <span className="ic"><Camera className="icon" aria-hidden="true" /></span>
          <span>
            <span className="pc-banner-title">レピちゃんフォトコン 特設ページ</span>
            <span className="sub">PHOTO CONTEST / 応募方法・賞・ルール</span>
          </span>
          <span className="pc-banner-period">応募期間 2026.12.12（土）〜12.25（金）23:59</span>
          <span className="arr"><ArrowRight className="icon" aria-hidden="true" /></span>
        </a>
      </div>

      {/* ABOUT */}
      <section className="catch-sec" id="about">
        <div className="wrap">
          <p className="sec-label"><b>01</b> ABOUT — 集会について</p>
          <p className="catch" id="catch" ref={catchRef}>
            {CATCH_TEXT.split('').map((ch, i) => (
              <span key={i} className="ch" style={{ transitionDelay: `${i * 30}ms` }}>{ch}</span>
            ))}
          </p>
          <div className="about-text">
            <p>月に一回、22:00から定期集会を行なっています。</p>
            <p>
              アバターを持っていない方も大歓迎！
              <br />
              会場内にサンプルアバターを設置しているのでお気軽にご参加ください！
              <br />
              いつもきてくれる人もありがとう！！！
            </p>
          </div>
        </div>
      </section>

      {/* MEMORIES */}
      <section className="lists" id="memories">
        <div className="wrap">
          <p className="sec-label"><b>02</b> MEMORIES — 集会での思い出</p>
          <div className="memories-grid">
            <div>
              <h2 className="list-head">MEMORIES <span className="side">PHOTO ARCHIVE</span></h2>
              <p className="rule-note">集会で撮らせていただいたお写真を、Google Driveにて公開しております。是非ご覧ください。</p>
              <div id="memList">
                {MEMORIES.length === 0 && (
                  <div className="memory-empty">
                    <span className="idx">M.--</span>
                    <span className="t">思い出の写真は準備中です</span>
                    <span className="r">IN PREPARATION</span>
                  </div>
                )}
                {MEMORIES.map((mem, idx) => (
                  <a key={mem.driveUrl} className="trow rv memory-link" href={mem.driveUrl} target="_blank" rel="noreferrer">
                    <span className="idx">M.{String(idx + 1).padStart(2, '0')}</span>
                    <span className="t">{mem.title}</span>
                    <span className="r">{mem.date ? `${mem.date} ` : ''}<ArrowUpRight className="icon" aria-hidden="true" /></span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track" id="marqueeTrack">
          {[0, 1, 2, 3].map((i) => (
            <span key={i}>
              <span className="sm">{NEXT_GATHERING_LABEL ? 'NEXT' : 'MONTHLY'}</span>
              {MARQUEE_TEXT}
              <span className="sep"></span>
            </span>
          ))}
        </div>
      </div>

      {/* LINK */}
      <section className="link-sec" id="link">
        <div className="wrap">
          <p className="sec-label"><b>03</b> LINK</p>
          <h2 className="sec-h">LINK</h2>
          <div className="link-list">
            <a className="link-row" href={BOOTH_URL} target="_blank" rel="noreferrer">
              <span className="ic"><ShoppingBag className="icon" aria-hidden="true" /></span>
              <span>BOOTH — レピ Repi<span className="sub">CHIYU / ORIGINAL 3D MODEL</span></span>
              <span className="status open">OPEN</span>
              <span className="arr"><ArrowUpRight className="icon" aria-hidden="true" /></span>
            </a>
            <a className="link-row" href={VRCHAT_GROUP_URL} target="_blank" rel="noreferrer">
              <span className="ic"><Users className="icon" aria-hidden="true" /></span>
              <span>VRChatグループ<span className="sub">REPI.9762 / GROUP</span></span>
              <span className="status open">OPEN</span>
              <span className="arr"><ArrowUpRight className="icon" aria-hidden="true" /></span>
            </a>
            <a className="link-row" href={X_HASHTAG_URL} target="_blank" rel="noreferrer">
              <span className="ic"><Hash className="icon" aria-hidden="true" /></span>
              <span>X — {GATHERING.hashtag}<span className="sub">POSTS / HASHTAG</span></span>
              <span className="status open">OPEN</span>
              <span className="arr"><ArrowUpRight className="icon" aria-hidden="true" /></span>
            </a>
            <a className="link-row" href={DISCORD_URL} target="_blank" rel="noreferrer">
              <span className="ic"><MessageCircle className="icon" aria-hidden="true" /></span>
              <span>Discord<span className="sub">COMMUNITY</span></span>
              <span className="status open">OPEN</span>
              <span className="arr"><ArrowUpRight className="icon" aria-hidden="true" /></span>
            </a>
          </div>
        </div>
      </section>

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
