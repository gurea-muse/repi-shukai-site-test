import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Gate from './components/Gate'
import Photocon from './components/Photocon'
import { GATE_SESSION_KEY } from './config'
import './index.css'

/** フォトコン特設ページ。テスト環境のため、集会ページと同じ合言葉の門を付けています。 */
function App() {
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem(GATE_SESSION_KEY) === '1',
  )
  return unlocked ? <Photocon /> : <Gate onUnlock={() => setUnlocked(true)} />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
