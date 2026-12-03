import AppLayout from './AppLayout'

const links = [
  { to: '/admin', label: 'Panel' },
  { to: '/admin/reportes', label: 'Reportes' },
  { to: '/admin/sectores', label: 'Sectores' },
  { to: '/admin/usuarios', label: 'Usuarios' },
  { to: '/admin/lecturas', label: 'Lecturas' },
]

export default function AdminLayout() {
  return <AppLayout title="Admin" links={links} />
}
