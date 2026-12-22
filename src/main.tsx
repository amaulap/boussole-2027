import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App.tsx'
import PwaNotice, { type EtatPwa } from './components/PwaNotice.tsx'

const racine = createRoot(document.getElementById('root')!)

function afficher(etat: EtatPwa) {
  racine.render(
    <StrictMode>
      <PwaNotice etat={etat} onFermer={() => afficher('aucun')} />
      <App />
    </StrictMode>,
  )
}
afficher('aucun')

// Service worker (précache de tout le build, mise à jour automatique). Aucune requête vers un tiers.
registerSW({
  immediate: true,
  onOfflineReady: () => afficher('hors-ligne-pret'),
})
