import { useState } from 'react'
import type { FormEvent } from 'react'
import { Lock, ArrowRight } from 'lucide-react'
import { STAFF_GATE_SESSION_KEY, STAFF_PASSWORD } from '../config'

/**
 * スタッフ専用ページの合言葉ゲート。
 * サイト本体の合言葉とは別の合言葉を使用する。
 * ※本物のセキュリティではない。合言葉は src/config.ts に平文で入っている。
 */
export default function StaffGate({ onUnlock }: { onUnlock: () => void }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState(false)

  function submit(e: FormEvent) {
    e.preventDefault()
    if (value === STAFF_PASSWORD) {
      sessionStorage.setItem(STAFF_GATE_SESSION_KEY, '1')
      onUnlock()
    } else {
      setError(true)
      setValue('')
    }
  }

  return (
    <div className="gate">
      <div className="gate-card">
        <p className="gate-kicker">REPI GATHERING — STAFF ONLY</p>
        <h1>スタッフ専用ページ</h1>
        <p>
          本ページはレピちゃんフォトコンの審査に使用するスタッフ専用ページです。
          合言葉を入力すると内容を表示します。
        </p>
        <form className="gate-form" onSubmit={submit}>
          <label htmlFor="staff-gate-password">合言葉 / PASSWORD</label>
          <input
            id="staff-gate-password"
            type="password"
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              setError(false)
            }}
            placeholder="合言葉を入力"
            autoComplete="current-password"
            autoFocus
          />
          {error && <p className="gate-error">合言葉が違います。再度ご入力ください。</p>}
          <button type="submit" className="btn btn-primary" style={{ marginTop: '0.4rem', justifyContent: 'center' }}>
            <Lock className="icon" aria-hidden="true" />
            ページを開く
            <ArrowRight className="icon" aria-hidden="true" />
          </button>
        </form>
        <p className="gate-note">STAFF ONLY — NOT LINKED FROM THE PUBLIC SITE</p>
      </div>
    </div>
  )
}
