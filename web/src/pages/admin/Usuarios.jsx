import { useCallback, useEffect, useState } from 'react'
import { Alert, Button, Card, Field, Table } from '../../components'
import useAuth from '../../hooks/useAuth'
import { actualizarUsuario, listarUsuarios } from '../../services/usuarios'

const activo = (valor) => valor === true || Number(valor) === 1
const ROLES = ['admin', 'pm_qa', 'brigadista', 'vecino']

export default function Usuarios() {
  const { usuario: usuarioActual } = useAuth()
  const [usuarios, setUsuarios] = useState([])
  const [filtroRol, setFiltroRol] = useState('')
  const [cargando, setCargando] = useState(true)
  const [guardandoId, setGuardandoId] = useState(null)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      setUsuarios(await listarUsuarios(filtroRol ? { rol: filtroRol } : {}))
    } catch (err) {
      setError(err.mensaje ?? 'No se pudieron cargar los usuarios.')
    } finally {
      setCargando(false)
    }
  }, [filtroRol])

  useEffect(() => { cargar() }, [cargar])

  const cambiarRol = async (cuenta, rol) => {
    setGuardandoId(cuenta.id)
    setError('')
    setMensaje('')
    try {
      const actualizado = await actualizarUsuario(cuenta.id, { rol })
      setUsuarios((actuales) => actuales.map((item) => item.id === cuenta.id ? actualizado : item))
      setMensaje(`Rol actualizado para ${cuenta.nombre}.`)
    } catch (err) {
      setError(err.mensaje ?? 'No se pudo actualizar el rol.')
    } finally {
      setGuardandoId(null)
    }
  }

  const cambiarEstado = async (cuenta) => {
    setGuardandoId(cuenta.id)
    setError('')
    setMensaje('')
    try {
      const actualizado = await actualizarUsuario(cuenta.id, { activo: !activo(cuenta.activo) })
      setUsuarios((actuales) => actuales.map((item) => item.id === cuenta.id ? actualizado : item))
      setMensaje(`Cuenta ${activo(actualizado.activo) ? 'activada' : 'desactivada'}.`)
    } catch (err) {
      setError(err.mensaje ?? 'No se pudo cambiar el estado de la cuenta.')
    } finally {
      setGuardandoId(null)
    }
  }

  const columnas = [
    { key: 'nombre', header: 'Nombre', render: (cuenta) => <span className="font-semibold">{cuenta.nombre}</span> },
    { key: 'email', header: 'Correo' },
    {
      key: 'rol', header: 'Rol', render: (cuenta) => (
        <select
          aria-label={`Rol de ${cuenta.nombre}`}
          value={cuenta.rol}
          disabled={guardandoId === cuenta.id || String(cuenta.id) === String(usuarioActual?.id)}
          onChange={(event) => cambiarRol(cuenta, event.target.value)}
          className="rounded-lg border border-selva/15 bg-agua px-2 py-1.5 text-sm text-selva disabled:opacity-60"
        >
          {ROLES.map((rol) => <option key={rol} value={rol}>{rol}</option>)}
        </select>
      ),
    },
    { key: 'activo', header: 'Estado', render: (cuenta) => activo(cuenta.activo) ? 'Activa' : 'Inactiva' },
    {
      key: 'accion', header: '', render: (cuenta) => (
        <Button
          variant="plain"
          className="!px-3 !py-1.5"
          disabled={guardandoId === cuenta.id || String(cuenta.id) === String(usuarioActual?.id)}
          onClick={() => cambiarEstado(cuenta)}
        >
          {guardandoId === cuenta.id ? 'Guardando…' : activo(cuenta.activo) ? 'Desactivar' : 'Activar'}
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <header className="border-b border-selva/15 pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-cota">Administración</p>
        <h1 className="titular mt-2 text-4xl md:text-5xl">Usuarios</h1>
        <p className="mt-3 text-selva/70">Consulta las cuentas y administra roles y estados.</p>
      </header>

      {error && <Alert type="error">{error}</Alert>}
      {mensaje && <Alert type="ok">{mensaje}</Alert>}

      <Card title="Cuentas registradas">
        <div className="mb-5 max-w-xs">
          <Field as="select" label="Filtrar por rol" name="rol" value={filtroRol} onChange={(event) => setFiltroRol(event.target.value)}>
            <option value="">Todos los roles</option>
            {ROLES.map((rol) => <option key={rol} value={rol}>{rol}</option>)}
          </Field>
        </div>
        <Table columns={columnas} rows={usuarios} loading={cargando} emptyMessage="No hay cuentas para este filtro." />
        {error && <Button variant="plain" className="mt-4" onClick={cargar}>Reintentar</Button>}
      </Card>
    </div>
  )
}
