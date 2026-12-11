import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/features/auth/AuthContext'
import { LoginPage } from '@/features/auth/LoginPage'
import { RutaPersonal } from '@/features/auth/RutaPersonal'
import { RegistroBarberiaPage } from '@/features/auth/RegistroBarberiaPage'
import { RegistroClientePage } from '@/features/auth/RegistroClientePage'
import { DirectorioPage } from '@/features/directorio/DirectorioPage'
import { AgendaPage } from '@/features/agenda/AgendaPage'
import { MisCitasPage } from '@/features/mis-citas/MisCitasPage'
import { PagoPage } from '@/features/pago/PagoPage'
import { ReservaPage } from '@/features/reserva/ReservaPage'
import { Layout } from '@/layout/Layout'

export function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<DirectorioPage />} />
          <Route path="b/:slug" element={<ReservaPage />} />
          <Route path="crear-cuenta" element={<RegistroClientePage />} />
          <Route path="registrar-barberia" element={<RegistroBarberiaPage />} />
            <Route path="pago/:codigo" element={<PagoPage />} />
            <Route path="mis-citas" element={<MisCitasPage />} />
            <Route path="ingresar" element={<LoginPage />} />
            <Route element={<RutaPersonal />}>
              <Route path="agenda" element={<AgendaPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </AuthProvider>
  )
}
