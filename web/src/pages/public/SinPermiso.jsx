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
        className="mt-4 inline-block border-[3px] border-selva bg-cota px-4 py-2 font-extrabold shadow-duro-sm"
      >
        Volver a mi pantalla
      </Link>
    </Card>
  )
}
