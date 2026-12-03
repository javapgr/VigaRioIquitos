import { Link } from 'react-router-dom'
import { Card } from '../../components'
import useAuth from '../../hooks/useAuth'
import { rutaInicial } from '../../routes/rutasPorRol'

export default function SinPermiso() {
  const { usuario } = useAuth()
  return (
    <Card title="Sin permiso" className="mx-auto max-w-lg">
      <p className="font-bold">Tu cuenta no tiene acceso a esta pantalla.</p>
      <Link
        to={usuario ? rutaInicial(usuario.rol) : '/login'}
        className="mt-4 inline-flex min-h-11 items-center rounded-xl border border-cota bg-gradient-to-r from-cota to-[#bdd887] px-4 py-2 font-bold text-agua shadow-duro-sm transition hover:-translate-y-0.5 hover:shadow-duro"
      >
        Volver a mi pantalla
      </Link>
    </Card>
  )
}
