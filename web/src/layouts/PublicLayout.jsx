import AppLayout from './AppLayout'
import useAuth from '../hooks/useAuth'
import { rutaInicial } from '../routes/rutasPorRol'

export default function PublicLayout() {
  const { autenticado, usuario } = useAuth()

  const links = autenticado
    ? [
        { to: '/alertas', label: 'Alertas' },
        { to: '/guia-estilos', label: 'Guía de estilos' },
        { to: rutaInicial(usuario.rol), label: 'Mi panel' },
      ]
    : [
        { to: '/alertas', label: 'Alertas' },
        { to: '/guia-estilos', label: 'Guía de estilos' },
        { to: '/login', label: 'Ingresar' },
        { to: '/registro', label: 'Registro' },
      ]

  return <AppLayout title="Público" links={links} />
}
