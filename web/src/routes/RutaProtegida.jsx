import { Navigate, Outlet, useLocation } from 'react-router-dom'
import useAuth from '../hooks/useAuth'

/**
 * Uso: <Route element={<RutaProtegida roles={['admin']} />}> ... </Route>
 * Sin sesión -> /login. Con sesión pero sin el rol -> /sin-permiso.
 */
export default function RutaProtegida({ roles }) {
  const { autenticado, usuario } = useAuth()
  const location = useLocation()

  if (!autenticado) return <Navigate to="/login" replace state={{ desde: location }} />
  if (roles && !roles.includes(usuario?.rol)) return <Navigate to="/sin-permiso" replace />
  return <Outlet />
}
