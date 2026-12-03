import AppLayout from './AppLayout'
import useAuth from '../hooks/useAuth'

export default function AdminLayout() {
  const { usuario } = useAuth()
  const esAdmin = usuario?.rol === 'admin'
  const links = [
    { to: '/admin', label: 'Panel' },
    { to: '/admin/sectores', label: 'Sectores' },
    ...(esAdmin ? [{ to: '/admin/usuarios', label: 'Usuarios' }] : []),
    { to: '/admin/lecturas', label: 'Lecturas' },
  ]

  return <AppLayout title={esAdmin ? 'Admin' : 'Consulta QA'} links={links} />
}
