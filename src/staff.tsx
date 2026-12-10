import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import StaffGate from './components/StaffGate'
import StaffPage from './components/StaffPage'
import { STAFF_GATE_SESSION_KEY } from './config'
import './index.css'

function StaffApp() {
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem(STAFF_GATE_SESSION_KEY) === '1',
  )
  return unlocked ? <StaffPage /> : <StaffGate onUnlock={() => setUnlocked(true)} />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StaffApp />
  </StrictMode>,
)
