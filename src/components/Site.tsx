import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  ChevronRight,
  Clock,
  Hash,
  MapPin,
  MessageCircle,
  ShoppingBag,
  Users,
} from 'lucide-react'
import { BOOTH_URL, GATHERING, VRCHAT_GROUP_NAME } from '../config'
import { MEMORIES, REPI_CHIBI, SCHEDULE_NOTES, VISUALS } from '../content'
import { daysToGo, fmtFull, fmtShort, nextGathering, upcomingGatherings } from '../lib/dates'

interface Detail {
  title: string
  date: string
  note: string
}

const CATCH_TEXT = 'レピちゃん集会は、あなたにほっとできる場所を提供します。'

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

export default function Site() {
  const next = nextGathering()
  const schedule = upcomingGatherings(6)
  const days = daysToGo(next)
  const bandText = `${next.getFullYear()}.${fmtShort(next)} SAT 22:00`

  const [detail, setDetail] = useState<Detail>({
    title: '定例集会（次回）',
    date: `${fmtFull(schedule[0])} 22:00〜23:00 / VRChat`,
    note: SCHEDULE_NOTES[0],
  })
  const [selectedKey, setSelectedKey] = useState<string>('S.01')

  const [visualIdx, setVisualIdx] = useState(0)
  const [fading, setFading] = useState(false)
  const [headerPhotoIdx, setHeaderPhotoIdx] = useState(0)
  const [reduceMotion, setReduceMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [toast, setToast] = useState('')
  const toastTimer = useRef<number | null>(null)

  const heroTitleRef = useRef<HTMLHeadingElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const catchRef = useRef<HTMLParagraphElement>(null)

  function showToast(msg: string) {
    setToast(msg)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 3200)
  }

  function swapVisual() {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setFading(true)
    window.setTimeout(
      () => {
        setVisualIdx((i) => (i + 1) % VISUALS.length)
        setFading(false)
      },
      reduce ? 0 : 280,
    )
  }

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

  const visual = VISUALS[visualIdx]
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
            <a href="#schedule">SCHEDULE</a>
            <a href="#credit">CREDIT</a>
            <a href="#link">LINK</a>
          </nav>
        </div>
        <div className="hero-meta">
          <p className="en">VRCHAT FAN GATHERING — #Repi3D</p>
          <p className="next">
            <Calendar className="icon" aria-hidden="true" />
            NEXT — <b>{fmtFull(next)} 22:00</b>
          </p>
        </div>
        <p className="hero-side" aria-hidden="true">
          MONTHLY — SECOND SATURDAY — 22:00 JST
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
            <p className="k">
              <Calendar className="icon" aria-hidden="true" />
              DATE / 次回
            </p>
            <p className="v">{fmtFull(next)}</p>
          </div>
          <div role="listitem">
            <p className="k">
              <Clock className="icon" aria-hidden="true" />
              TIME / 時間
            </p>
            <p className="v">
              <span className="mono">22:00–23:00</span> <span style={{ fontSize: '.8em' }}>JST</span>
            </p>
          </div>
          <div role="listitem">
            <p className="k">
              <MapPin className="icon" aria-hidden="true" />
              PLACE / 場所
            </p>
            <p className="v">{GATHERING.place}</p>
          </div>
          <div role="listitem">
            <p className="k">
              <Hash className="icon" aria-hidden="true" />
              HASHTAG
            </p>
            <p className="v">
              <span className="mono">{GATHERING.hashtag}</span>
            </p>
          </div>
        </div>
      </div>

      {/* CATCHPHRASE */}
      <section className="catch-sec">
        <div className="wrap">
          <p className="sec-label">
            <b>01</b> ABOUT — 集会について
          </p>
          <p className="catch" id="catch" ref={catchRef}>
            {CATCH_TEXT.split('').map((ch, i) => (
              <span key={i} className="ch" style={{ transitionDelay: `${i * 45}ms` }}>
                {ch}
              </span>
            ))}
          </p>
          <p className="catch-note">
            毎月第2土曜の夜にVRChatで開催予定の、レピが好きな人のための定例集会です。参加方法などの詳細は、確定次第このページでお知らせします。
          </p>
        </div>
      </section>

      {/* FRAMED VISUAL */}
      <section className="frame-sec">
        <div className="wrap">
          <p className="sec-label">
            <b>02</b> VISUAL — 集会ワールド
          </p>
          <figure className="frame-wrap">
            <span className="plus tl" aria-hidden="true">+</span>
            <span className="plus tr" aria-hidden="true">+</span>
            <span className="plus bl" aria-hidden="true">+</span>
            <span className="plus br" aria-hidden="true">+</span>
            <div
              className="frame"
              id="frameBox"
              role="button"
              tabIndex={0}
              aria-label="ビジュアルを切り替える"
              onClick={swapVisual}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  swapVisual()
                }
              }}
            >
              <img id="frameImg" src={visual.src} alt={visual.alt} className={fading ? 'fading' : ''} />
              <div className="badge">
                <span id="frameCount">
                  VISUAL 0{visualIdx + 1} / 0{VISUALS.length}
                </span>
                <button
                  type="button"
                  id="frameBtn"
                  onClick={(e) => {
                    e.stopPropagation()
                    swapVisual()
                  }}
                >
                  NEXT <ChevronRight className="icon" aria-hidden="true" />
                </button>
              </div>
            </div>
            <figcaption className="frame-cap">
              <span id="frameCap">{visual.cap}</span>
              <span className="mono">ORIGINAL ILLUSTRATION</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* LISTS */}
      <section className="lists" id="schedule">
        <div className="wrap">
          <p className="sec-label">
            <b>03</b> INDEX — 予定と思い出の一覧
          </p>
          <div className="lists-grid">
            <div className="col-schedule">
              <h2 className="list-head">
                SCHEDULE <span className="side">UPCOMING</span>
              </h2>
              <p className="rule-note">
                日程は「毎月第2土曜 22:00〜23:00」のルールで自動表示しています。手作業の更新は不要です。
              </p>
              <div id="schedList">
                {schedule.map((d, idx) => {
                  const key = `S.${String(idx + 1).padStart(2, '0')}`
                  return (
                    <button
                      key={key}
                      type="button"
                      className="trow rv"
                      aria-pressed={selectedKey === key}
                      onClick={() => {
                        setSelectedKey(key)
                        setDetail({
                          title: idx === 0 ? '定例集会（次回）' : '定例集会',
                          date: `${fmtFull(d)} 22:00〜23:00 / VRChat`,
                          note: SCHEDULE_NOTES[idx],
                        })
                      }}
                    >
                      <span className="idx">{key}</span>
                      <span className="t">{idx === 0 ? '定例集会 — 次回' : '定例集会'}</span>
                      <span className="r">
                        <span className="wk">SAT </span>
                        {fmtShort(d)}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
            <figure className="center-img">
              <div className="ph">
                <img src={REPI_CHIBI.src} alt={REPI_CHIBI.alt} />
              </div>
              <figcaption>
                REPI — CHIYU
                <br />
                ORIGINAL ILLUSTRATION
              </figcaption>
            </figure>
            <div className="col-memories">
              <h2 className="list-head">
                MEMORIES <span className="side">ARCHIVE</span>
              </h2>
              
              <p className="rule-note">
                {MEMORIES.length > 0
                  ? '実際に開催された集会の記録です。行を選ぶと、その回のメモが下に出ます。'
                  : '実際に開催された集会の記録は、内容が確定次第こちらに掲載します。'}
              </p>
              <div id="memList">
                {MEMORIES.length === 0 && (
                  <div className="memory-empty">
                    <span className="idx">M.--</span>
                    <span className="t">集会の記録は準備中です</span>
                    <span className="r">IN PREPARATION</span>
                  </div>
                )}
                {MEMORIES.map((mem, idx) => {
                  const key = `M.${String(idx + 1).padStart(2, '0')}`
                  return (
                    <button
                      key={key}
                      type="button"
                      className="trow rv"
                      aria-pressed={selectedKey === key}
                      onClick={() => {
                        setSelectedKey(key)
                        setDetail({
                          title: mem.title,
                          date: `${mem.date} 開催 / VRChat`,
                          note: mem.note,
                        })
                      }}
                    >
                      <span className="idx">{key}</span>
                      <span className="t">{mem.title}</span>
                      <span className="r">{mem.date}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
          <div className="detail" id="detailBox" aria-live="polite">
            <div className="d-head">
              <span>SELECTED ENTRY</span>
              <span className="live">DETAIL</span>
            </div>
            <div className="d-body">
              <span className="k">TITLE</span>
              <span className="v ttl" id="dTitle">
                {detail.title}
              </span>
              <span className="k">DATE</span>
              <span className="v" id="dDate">
                {detail.date}
              </span>
              <span className="k last">NOTE</span>
              <span className="v last">
                <p id="dNote">{detail.note}</p>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* CREDIT */}
      <section className="credit" id="credit">
        <div className="wrap">
          <p className="sec-label">
            <b>04</b> CREDIT
          </p>
          <h2>CREDIT</h2>
          <table>
            <tbody>
              <tr>
                <th scope="row">ORIGINAL AVATAR</th>
                <td>
                  <b>レピ Repi</b> — オリジナル3Dモデル
                </td>
              </tr>
              <tr>
                <th scope="row">AVATAR SHOP</th>
                <td>治癒（CHIYU）</td>
              </tr>
              <tr>
                <th scope="row">HASHTAG</th>
                <td>
                  <span className="mono">#Repi3D</span>
                </td>
              </tr>
              <tr>
                <th scope="row">PLATFORM</th>
                <td>VRChat</td>
              </tr>
              <tr>
                <th scope="row">ILLUSTRATION</th>
                <td>レピちゃん集会（本ページのためのオリジナル）</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* BIG NUMBER INFO */}
      <section className="info">
        <div className="wrap">
          <p className="sec-label">
            <b>05</b> AVATAR DATA — レピ本体
          </p>
          <p className="name">Repi</p>
          <p className="code">BOOTH — ITEM 9016663 / ORIGINAL 3D MODEL</p>
          <div className="info-rows">
            <div className="info-row">
              <span className="lab">SHOP</span>
              <span className="val">
                治癒 <small>CHIYU</small>
              </span>
            </div>
            <div className="info-row">
              <span className="lab">PRICE</span>
              <span className="val">
                6,000 <small>YEN</small>
              </span>
            </div>
            <div className="info-row">
              <span className="lab">RELEASE</span>
              <span className="val">2026.11.09</span>
            </div>
          </div>
          <a className="btn btn-primary" href={BOOTH_URL} target="_blank" rel="noopener">
            <ShoppingBag className="icon" aria-hidden="true" />
            BOOTHで「レピ」を見る
            <ArrowUpRight className="icon" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track" id="marqueeTrack">
          {[0, 1, 2, 3].map((i) => (
            <span key={i}>
              <span className="sm">NEXT GATHERING</span>
              {bandText}
              <span className="sep"></span>
            </span>
          ))}
        </div>
      </div>

      {/* EVENT */}
      <section className="event">
        <div className="wrap">
          <h2>
            NEXT
            <br />
            GATHERING
          </h2>
          <p className="big-days">
            DAYS TO GO
            <b id="evBigDays">
              {days <= 0 ? (
                <em>TODAY</em>
              ) : (
                <>
                  {days}{' '}
                  <em style={{ fontSize: '.38em', letterSpacing: '.2em' }}>DAYS</em>
                </>
              )}
            </b>
          </p>
          <p className="date" id="evDate">
            {fmtFull(next)} 22:00〜23:00
          </p>
          <p className="place">
            22:00〜23:00 / VRChat
            <br />
            参加方法・グループリンクは準備中です
          </p>
          <div className="steps" aria-label="参加の流れ">
            <div className="step">
              <span className="n">STEP 01</span>
              参加方法は準備中です<span className="st"> — IN PREPARATION</span>
            </div>
            <div className="step">
              <span className="n">STEP 02</span>
              当日22:00にVRChatで開始予定です
            </div>
            <div className="step">
              <span className="n">STEP 03</span>
              詳細は、確定次第このページに掲載します
            </div>
          </div>
          <br />
          <a className="btn btn-outline" href="#schedule">
            SCHEDULEを見る
            <ArrowRight className="icon" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* LINK */}
      <section className="link-sec" id="link">
        <div className="wrap">
          <p className="sec-label">
            <b>06</b> LINK
          </p>
          <h2 className="sec-h">LINK</h2>
          <div className="link-list">
            <a className="link-row" href={BOOTH_URL} target="_blank" rel="noopener">
              <span className="ic">
                <ShoppingBag className="icon" aria-hidden="true" />
              </span>
              <span>
                BOOTH — レピ Repi<span className="sub">CHIYU / ORIGINAL 3D MODEL</span>
              </span>
              <span className="status open">OPEN</span>
              <span className="arr">
                <ArrowUpRight className="icon" aria-hidden="true" />
              </span>
            </a>
            <button
              type="button"
              className="link-row prep-btn"
              onClick={() => showToast('このリンクは準備中です。公開され次第、ここに掲載します。')}
            >
              <span className="ic">
                <Users className="icon" aria-hidden="true" />
              </span>
              <span>
                VRChat グループ<span className="sub">{VRCHAT_GROUP_NAME} / URL IN PREPARATION</span>
              </span>
              <span className="status">IN PREPARATION</span>
              <span className="arr">
                <ChevronRight className="icon" aria-hidden="true" />
              </span>
            </button>
            <button
              type="button"
              className="link-row prep-btn"
              onClick={() => showToast('このリンクは準備中です。公開され次第、ここに掲載します。')}
            >
              <span className="ic">
                <Hash className="icon" aria-hidden="true" />
              </span>
              <span>
                X — #Repi3D<span className="sub">POSTS / HASHTAG</span>
              </span>
              <span className="status">IN PREPARATION</span>
              <span className="arr">
                <ChevronRight className="icon" aria-hidden="true" />
              </span>
            </button>
            <button
              type="button"
              className="link-row prep-btn"
              onClick={() => showToast('このリンクは準備中です。公開され次第、ここに掲載します。')}
            >
              <span className="ic">
                <MessageCircle className="icon" aria-hidden="true" />
              </span>
              <span>
                Discord<span className="sub">COMMUNITY</span>
              </span>
              <span className="status">IN PREPARATION</span>
              <span className="arr">
                <ChevronRight className="icon" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>
      </section>

      <footer>
        <div className="f-grid">
          <p className="note">
            本サイトは、オリジナル3Dモデル「レピ Repi」の非公式ファン集会ページです。
            {HEADER_PHOTOS.length > 0
              ? 'ヘッダーには集会の写真を掲載しています。本文中のイラストは本ページのためのオリジナルです。'
              : '掲載イラストはすべて本ページのためのオリジナルで、公式画像は使用していません。'}
          </p>
          <p className="copy">
            <b>REPI GATHERING</b> — CAT. REPI-001
            <br />
            2026 レピちゃん集会
          </p>
        </div>
      </footer>

      <div className={`toast${toast ? ' show' : ''}`} id="toast" role="status">
        {toast}
      </div>
    </>
  )
}
