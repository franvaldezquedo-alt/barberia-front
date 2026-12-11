import '@fontsource-variable/manrope'
import '@fontsource/marcellus'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { createServices } from './app/container'
import { ServicesProvider } from './app/ServicesContext'
import './styles/index.css'

const services = createServices()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ServicesProvider services={services}>
      <App />
    </ServicesProvider>
  </StrictMode>,
)
