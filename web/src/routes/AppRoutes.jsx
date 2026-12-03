import { Navigate, Route, Routes } from 'react-router-dom'
import PublicLayout from '../layouts/PublicLayout'
import VecinoLayout from '../layouts/VecinoLayout'
import BrigadistaLayout from '../layouts/BrigadistaLayout'
import AdminLayout from '../layouts/AdminLayout'
import RutaProtegida from './RutaProtegida'
import Placeholder from '../pages/Placeholder'
import Alertas from '../pages/public/Alertas'
import GuiaEstilos from '../pages/public/GuiaEstilos'
import Login from '../pages/public/Login'
import Registro from '../pages/public/Registro'
import SinPermiso from '../pages/public/SinPermiso'
import AdminDashboard from '../pages/admin/AdminDashboard'
import BandejaReportes from '../pages/brigadista/BandejaReportes'
import DetalleReporte from '../pages/brigadista/DetalleReporte'
import NuevaLectura from '../pages/brigadista/NuevaLectura'
import NuevoReporte from '../pages/vecino/NuevoReporte'
import MisReportes from '../pages/vecino/MisReportes'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/alertas" element={<Alertas />} />
        <Route path="/guia-estilos" element={<GuiaEstilos />} />
        <Route path="/sin-permiso" element={<SinPermiso />} />
      </Route>

      <Route element={<RutaProtegida roles={['vecino']} />}>
        <Route element={<VecinoLayout />}>
          <Route path="/vecino/reportes/nuevo" element={<NuevoReporte />} />
          <Route path="/vecino/reportes" element={<MisReportes />} />
        </Route>
      </Route>

      <Route element={<RutaProtegida roles={['brigadista']} />}>
        <Route element={<BrigadistaLayout />}>
          <Route path="/brigadista/reportes" element={<BandejaReportes />} />
          <Route path="/brigadista/reportes/:id" element={<DetalleReporte />} />
          <Route path="/brigadista/lecturas/nueva" element={<NuevaLectura />} />
        </Route>
      </Route>

      <Route element={<RutaProtegida roles={['admin', 'pm_qa']} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/sectores" element={<Placeholder title="Sectores" task="el panel administrador" />} />
          <Route element={<RutaProtegida roles={['admin']} />}>
            <Route path="/admin/usuarios" element={<Placeholder title="Usuarios" task="el panel administrador" />} />
          </Route>
          <Route path="/admin/lecturas" element={<Placeholder title="Lecturas por río" task="el panel administrador" />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/alertas" replace />} />
      <Route path="*" element={<Placeholder title="Página no encontrada" task="404" />} />
    </Routes>
  )
}
