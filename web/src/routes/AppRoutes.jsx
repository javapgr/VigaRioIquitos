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
import Reportes from '../pages/admin/Reportes'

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
          <Route path="/vecino/reportes/nuevo" element={<Placeholder title="Nuevo reporte" task="la tarea de reportes" />} />
          <Route path="/vecino/reportes" element={<Placeholder title="Mis reportes" task="la tarea de reportes" />} />
        </Route>
      </Route>

      <Route element={<RutaProtegida roles={['brigadista']} />}>
        <Route element={<BrigadistaLayout />}>
          <Route path="/brigadista/reportes" element={<Placeholder title="Bandeja de reportes" task="el panel brigadista" />} />
          <Route path="/brigadista/reportes/:id" element={<Placeholder title="Detalle de reporte" task="el panel brigadista" />} />
          <Route path="/brigadista/lecturas/nueva" element={<Placeholder title="Nueva lectura" task="el panel brigadista" />} />
        </Route>
      </Route>

      <Route element={<RutaProtegida roles={['admin', 'pm_qa']} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin/reportes" element={<Reportes />} />
          <Route path="/admin" element={<Placeholder title="Panel de administración" task="el panel administrador" />} />
          <Route path="/admin/sectores" element={<Placeholder title="Sectores" task="el panel administrador" />} />
          <Route path="/admin/usuarios" element={<Placeholder title="Usuarios" task="el panel administrador" />} />
          <Route path="/admin/lecturas" element={<Placeholder title="Lecturas por río" task="el panel administrador" />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/alertas" replace />} />
      <Route path="*" element={<Placeholder title="Página no encontrada" task="404" />} />
    </Routes>
  )
}
