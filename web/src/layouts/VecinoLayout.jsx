import AppLayout from './AppLayout'

const links = [
  { to: '/alertas', label: 'Alertas' },
  { to: '/vecino/reportes/nuevo', label: 'Nuevo reporte' },
  { to: '/vecino/reportes', label: 'Mis reportes' },
]

export default function VecinoLayout() {
  return <AppLayout title="Vecino" links={links} />
}
