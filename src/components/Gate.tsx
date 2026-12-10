import { useState } from 'react'
import type { FormEvent } from 'react'
import { Lock, ArrowRight } from 'lucide-react'
import { GATE_SESSION_KEY, SITE_PASSWORD } from '../config'

/**
 * パスワードの門（開発中の目隠し）。
 * 合言葉が合えば sessionStorage に記録し、同じタブでの再訪時は再入力不要になる。
 * ※本物のセキュリティではない。パスワードは src/config.ts に平文で入っている。
 */
export default function Gate({ onUnlock }: { onUnlock: () => void }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState(false)

  function submit(e: FormEvent) {
    e.preventDefault()
    if (value === SITE_PASSWORD) {
      sessionStorage.setItem(GATE_SESSION_KEY, '1')
      onUnlock()
    } else {
      setError(true)
      setValue('')
    }
  }

  return (
    <div className="gate">
      <div className="gate-card">
        <p className="gate-kicker">REPI GATHERING — TEST ENVIRONMENT</p>
        <h1>レピちゃん集会</h1>
        <p>
          このサイトはテスト環境です。合言葉を入れると、中身を見ることができます。
        </p>
        <form className="gate-form" onSubmit={submit}>
          <label htmlFor="gate-password">合言葉 / PASSWORD</label>
          <input
            id="gate-password"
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
          {error && <p className="gate-error">合言葉がちがいます。もう一度ためしてください。</p>}
          <button type="submit" className="btn btn-primary" style={{ marginTop: '0.4rem', justifyContent: 'center' }}>
            <Lock className="icon" aria-hidden="true" />
            サイトをひらく
            <ArrowRight className="icon" aria-hidden="true" />
          </button>
        </form>
        <p className="gate-note">TEST ENVIRONMENT — NOT THE PRODUCTION SITE</p>
      </div>
    </div>
  )
}
