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
import Sectores from '../pages/admin/Sectores'
import Usuarios from '../pages/admin/Usuarios'
import Lecturas from '../pages/admin/Lecturas'
import ListaReportes from '../pages/reportes/ListaReportes'
import DetalleReporte from '../pages/reportes/DetalleReporte'
import NuevaLectura from '../pages/brigadista/NuevaLectura'
import NuevoReporte from '../pages/vecino/NuevoReporte'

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
          <Route path="/vecino/reportes" element={<ListaReportes key="vecino" base="/vecino/reportes" titulo="Mis reportes" vecino />} />
          <Route path="/vecino/reportes/:id" element={<DetalleReporte volver="/vecino/reportes" />} />
        </Route>
      </Route>

      <Route element={<RutaProtegida roles={['brigadista']} />}>
        <Route element={<BrigadistaLayout />}>
          <Route path="/brigadista/reportes" element={<ListaReportes key="brigadista" base="/brigadista/reportes" titulo="Bandeja de reportes" />} />
          <Route path="/brigadista/reportes/:id" element={<DetalleReporte volver="/brigadista/reportes" brigadista />} />
          <Route path="/brigadista/lecturas/nueva" element={<NuevaLectura />} />
        </Route>
      </Route>

      <Route element={<RutaProtegida roles={['admin', 'pm_qa']} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/sectores" element={<Sectores />} />
          <Route element={<RutaProtegida roles={['admin']} />}>
            <Route path="/admin/reportes" element={<ListaReportes key="admin" base="/admin/reportes" titulo="Reportes ciudadanos" />} />
            <Route path="/admin/reportes/:id" element={<DetalleReporte volver="/admin/reportes" />} />
            <Route path="/admin/usuarios" element={<Usuarios />} />
          </Route>
          <Route path="/admin/lecturas" element={<Lecturas />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/alertas" replace />} />
      <Route path="*" element={<Placeholder title="Página no encontrada" task="404" />} />
    </Routes>
  )
}
