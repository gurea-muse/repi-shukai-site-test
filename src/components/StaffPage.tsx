import { Gavel, Info } from 'lucide-react'
import Judging from './Judging'

export default function StaffPage() {
  return (
    <div className="staff">
      <header className="staff-top">
        <span className="brand">
          <span className="dot" aria-hidden="true" />
          レピちゃん集会
        </span>
        <span className="staff-top-label">STAFF ONLY</span>
      </header>

      <main className="wrap staff-main">
        <div className="staff-head">
          <p className="sec-label">
            <b>STAFF</b> PHOTO CONTEST — JUDGING
          </p>
          <h1>スタッフ専用ページ</h1>
        </div>

        <section className="staff-sec" aria-labelledby="staff-judging">
          <p className="sec-label">
            <b>01</b> JUDGING
          </p>
          <h2 id="staff-judging" className="sec-h staff-h">
            <Gavel className="icon" aria-hidden="true" /> 審査ページ
          </h2>
          <p className="staff-sub" style={{ marginBottom: '1.2rem' }}>
            応募CSVを取り込み、魅力・構図・独創性の3項目で採点を行います。
            採点結果は結果CSVとして出力し、全員分を集めて総合結果を確認します。
          </p>
          <Judging />
        </section>

        <aside className="staff-note" style={{ marginTop: 'clamp(2.8rem, 7vw, 4.5rem)' }}>
          <p className="staff-note-title">
            <Info className="icon" aria-hidden="true" /> 本ページの位置づけ
          </p>
          <p>
            審査ページで取り込んだ応募データと採点は、各自のブラウザ内にのみ保存され、
            結果CSVで受け渡しを行います。サイトのコード側に審査データは含まれません。
          </p>
        </aside>
      </main>

      <footer>
        <div className="f-grid">
          <p className="note">
            本ページはレピちゃん集会のスタッフ専用ページです。表側のサイトからはリンクしていません。
          </p>
          <p className="copy">
            <b>レピちゃん集会</b>
            <br />
            STAFF ONLY — PHOTO CONTEST JUDGING
          </p>
        </div>
      </footer>
    </div>
  )
}
