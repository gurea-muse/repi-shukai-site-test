import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Gate from './components/Gate'
import Site from './components/Site'
import { GATE_SESSION_KEY } from './config'
import './index.css'

function App() {
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem(GATE_SESSION_KEY) === '1',
  )
  return unlocked ? <Site /> : <Gate onUnlock={() => setUnlocked(true)} />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
