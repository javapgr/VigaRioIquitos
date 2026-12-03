import AppLayout from './AppLayout'

const links = [
  { to: '/alertas', label: 'Alertas' },
  { to: '/login', label: 'Ingresar' },
  { to: '/registro', label: 'Registro' },
]

export default function PublicLayout() {
  return <AppLayout title="Público" links={links} />
}
