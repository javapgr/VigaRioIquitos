import AppLayout from './AppLayout'

const links = [
  { to: '/brigadista/reportes', label: 'Reportes' },
  { to: '/brigadista/lecturas/nueva', label: 'Nueva lectura' },
]

export default function BrigadistaLayout() {
  return <AppLayout title="Brigadista" links={links} />
}
