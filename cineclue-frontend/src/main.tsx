import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { AuthProvider } from './Provider/AuthProvider.tsx'
import { GameProvider } from './Provider/GameProvider.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <GameProvider>
        <App/>
      </GameProvider>
    </AuthProvider>
  </StrictMode>,
)
