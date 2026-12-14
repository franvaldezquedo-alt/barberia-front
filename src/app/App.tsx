import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { esAdminPlataforma, esDueno, esPersonal, esPublico } from '@/domain/rules/roles'
import { AuthProvider } from '@/features/auth/AuthContext'
import { LoginPage } from '@/features/auth/LoginPage'
import { RegistroClientePage } from '@/features/auth/RegistroClientePage'
import { RutaPorRol } from '@/features/auth/RutaPorRol'
import { AdminBarberiasPage } from '@/features/admin/AdminBarberiasPage'
import { NuevaBarberiaPage } from '@/features/admin/NuevaBarberiaPage'
import { DirectorioPage } from '@/features/directorio/DirectorioPage'
import { AgendaPage } from '@/features/agenda/AgendaPage'
import { MisCitasPage } from '@/features/mis-citas/MisCitasPage'
import { ClientesPage } from '@/features/panel/ClientesPage'
import { InicioPage } from '@/features/panel/InicioPage'
import { MiBarberiaPage } from '@/features/panel/MiBarberiaPage'
import { PagosPage } from '@/features/panel/PagosPage'
import { PanelLayout } from '@/features/panel/PanelLayout'
import { PagoPage } from '@/features/pago/PagoPage'
import { ReservaPage } from '@/features/reserva/ReservaPage'
import { Layout } from '@/layout/Layout'

export function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route element={<RutaPorRol permite={esPublico} />}>
              <Route index element={<DirectorioPage />} />
              <Route path="b/:slug" element={<ReservaPage />} />
              <Route path="mis-citas" element={<MisCitasPage />} />
            </Route>
            <Route path="crear-cuenta" element={<RegistroClientePage />} />
            <Route element={<RutaPorRol permite={esAdminPlataforma} />}>
              <Route path="admin" element={<AdminBarberiasPage />} />
              <Route path="admin/nueva-barberia" element={<NuevaBarberiaPage />} />
            </Route>
            <Route path="pago/:codigo" element={<PagoPage />} />
            <Route path="ingresar" element={<LoginPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
          <Route element={<RutaPorRol permite={esPersonal} />}>
            <Route element={<PanelLayout />}>
              <Route path="panel" element={<InicioPage />} />
              <Route path="agenda" element={<AgendaPage />} />
              <Route path="pagos" element={<PagosPage />} />
              <Route path="clientes" element={<ClientesPage />} />
              <Route element={<RutaPorRol permite={esDueno} />}>
                <Route path="mi-barberia" element={<MiBarberiaPage />} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </HashRouter>
    </AuthProvider>
  )
}
