import { Navigate, Outlet, useLocation } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import { Button } from '../components'

/**
 * Uso: <Route element={<RutaProtegida roles={['admin']} />}> ... </Route>
 * Sin sesión -> /login. Con sesión pero sin el rol -> /sin-permiso.
 */
export default function RutaProtegida({ roles }) {
  const { autenticado, usuario, cargandoSesion, errorVerificacion, reintentarVerificacion } = useAuth()
  const location = useLocation()

  if (cargandoSesion) {
    return <main className="mx-auto grid min-h-[45vh] max-w-xl place-items-center px-4 text-center">Verificando tu sesión…</main>
  }
  if (errorVerificacion) {
    return (
      <main className="mx-auto grid min-h-[45vh] max-w-xl place-items-center px-4 text-center">
        <div role="alert" className="space-y-4 rounded-2xl border border-selva/15 bg-papel p-6 shadow-duro-sm">
          <p>{errorVerificacion}</p>
          <Button onClick={reintentarVerificacion}>Reintentar</Button>
        </div>
      </main>
    )
  }
  if (!autenticado) return <Navigate to="/login" replace state={{ desde: location }} />
  if (roles && !roles.includes(usuario?.rol)) return <Navigate to="/sin-permiso" replace />
  return <Outlet />
}
