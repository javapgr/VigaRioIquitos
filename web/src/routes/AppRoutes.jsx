import { Navigate, Route, Routes } from 'react-router-dom'
import PublicLayout from '../layouts/PublicLayout'
import VecinoLayout from '../layouts/VecinoLayout'
import BrigadistaLayout from '../layouts/BrigadistaLayout'
import AdminLayout from '../layouts/AdminLayout'
import Placeholder from '../pages/Placeholder'
import Alertas from '../pages/public/Alertas'
import GuiaEstilos from '../pages/public/GuiaEstilos'

// Las rutas protegidas por rol se agregan en FE-02 (RutaProtegida).
export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/login" element={<Placeholder title="Iniciar sesión" task="FE-02" />} />
        <Route path="/registro" element={<Placeholder title="Registro de vecino" task="FE-02" />} />
        <Route path="/alertas" element={<Alertas />} />
        <Route path="/guia-estilos" element={<GuiaEstilos />} />
      </Route>

      <Route element={<VecinoLayout />}>
        <Route path="/vecino/reportes/nuevo" element={<Placeholder title="Nuevo reporte" task="FE-03" />} />
        <Route path="/vecino/reportes" element={<Placeholder title="Mis reportes" task="FE-03" />} />
      </Route>

      <Route element={<BrigadistaLayout />}>
        <Route path="/brigadista/reportes" element={<Placeholder title="Bandeja de reportes" task="FE-04" />} />
        <Route path="/brigadista/reportes/:id" element={<Placeholder title="Detalle de reporte" task="FE-04" />} />
        <Route path="/brigadista/lecturas/nueva" element={<Placeholder title="Nueva lectura" task="FE-04" />} />
      </Route>

      <Route element={<AdminLayout />}>
        <Route path="/admin" element={<Placeholder title="Panel de administración" task="FE-05" />} />
        <Route path="/admin/sectores" element={<Placeholder title="Sectores" task="FE-05" />} />
        <Route path="/admin/usuarios" element={<Placeholder title="Usuarios" task="FE-05" />} />
        <Route path="/admin/lecturas" element={<Placeholder title="Lecturas por río" task="FE-05" />} />
      </Route>

      <Route path="/" element={<Navigate to="/alertas" replace />} />
      <Route path="*" element={<Placeholder title="Página no encontrada" task="404" />} />
    </Routes>
  )
}
