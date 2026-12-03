import { useCallback, useEffect, useState } from 'react'
import { Alert, Button, Card, Field, Table } from '../../components'
import useAuth from '../../hooks/useAuth'
import { actualizarSector, crearSector, listarSectores } from '../../services/sectores'
import EditarSector from './EditarSector'

const activo = (valor) => valor === true || Number(valor) === 1

export default function Sectores() {
  const { usuario } = useAuth()
  const esAdmin = usuario?.rol === 'admin'
  const [sectores, setSectores] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [sectorEnEdicion, setSectorEnEdicion] = useState(null)
  const [form, setForm] = useState({ nombre: '', distrito: '', rio: '', cota: '' })

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      setSectores(await listarSectores())
    } catch (err) {
      setError(err.mensaje ?? 'No se pudieron cargar los sectores.')
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => { cargar() }, [cargar])

  const enviar = async (event) => {
    event.preventDefault()
    setGuardando(true)
    setError('')
    setMensaje('')
    try {
      await crearSector({ ...form, provincia: 'Maynas', cota: Number(form.cota) })
      setForm({ nombre: '', distrito: '', rio: '', cota: '' })
      setMensaje('Sector creado.')
      await cargar()
    } catch (err) {
      setError(err.mensaje ?? 'No se pudo crear el sector.')
    } finally {
      setGuardando(false)
    }
  }

  const cambiarEstado = async (sector) => {
    setError('')
    setMensaje('')
    try {
      await actualizarSector(sector.id, { activo: !activo(sector.activo) })
      setMensaje(`Sector ${activo(sector.activo) ? 'desactivado' : 'activado'}.`)
      await cargar()
    } catch (err) {
      setError(err.mensaje ?? 'No se pudo actualizar el sector.')
    }
  }

  function confirmarEdicion(actualizado) {
    setSectores((lista) => lista.map((sector) => sector.id === actualizado.id ? actualizado : sector))
    setSectorEnEdicion(null)
    setMensaje('Sector actualizado.')
  }

  const columnas = [
    { key: 'nombre', header: 'Sector', render: (sector) => <span className="font-semibold">{sector.nombre}</span> },
    { key: 'distrito', header: 'Distrito' },
    { key: 'rio', header: 'Río' },
    { key: 'cota', header: 'Cota (m)' },
    { key: 'activo', header: 'Estado', render: (sector) => activo(sector.activo) ? 'Activo' : 'Inactivo' },
    ...(esAdmin ? [{
      key: 'accion', header: '', render: (sector) => (
        <div className="flex flex-wrap gap-1">
          <Button variant="plain" className="!px-3 !py-1.5" aria-label={`Editar ${sector.nombre}`} onClick={() => {
            setMensaje('')
            setSectorEnEdicion(sector)
          }}>Editar</Button>
          <Button variant="plain" className="!px-3 !py-1.5" onClick={() => cambiarEstado(sector)}>
            {activo(sector.activo) ? 'Desactivar' : 'Activar'}
          </Button>
        </div>
      ),
    }] : []),
  ]

  return (
    <div className="space-y-6">
      <header className="border-b border-selva/15 pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-cota">Catálogo territorial</p>
        <h1 className="titular mt-2 text-4xl md:text-5xl">Sectores</h1>
        <p className="mt-3 text-selva/70">Sectores y cotas registrados en el sistema.</p>
      </header>

      {error && <Alert type="error">{error}</Alert>}
      {mensaje && <Alert type="ok">{mensaje}</Alert>}

      {esAdmin && (
        <Card title="Agregar sector">
          <form onSubmit={enviar} className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre del sector" name="nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} minLength={2} maxLength={120} required />
            <Field label="Distrito" name="distrito" value={form.distrito} onChange={(e) => setForm({ ...form, distrito: e.target.value })} minLength={2} maxLength={100} required />
            <Field label="Río" name="rio" value={form.rio} onChange={(e) => setForm({ ...form, rio: e.target.value })} minLength={2} maxLength={80} required />
            <Field label="Cota (m)" name="cota" type="number" step="0.01" value={form.cota} onChange={(e) => setForm({ ...form, cota: e.target.value })} required />
            <Button type="submit" disabled={guardando} className="sm:col-span-2 sm:justify-self-end">
              {guardando ? 'Guardando…' : 'Guardar sector'}
            </Button>
          </form>
        </Card>
      )}

      <Card title="Sectores registrados">
        <Table columns={columnas} rows={sectores} loading={cargando} emptyMessage="No hay sectores registrados." />
        {error && <Button variant="plain" className="mt-4" onClick={cargar}>Reintentar</Button>}
      </Card>
      {esAdmin && sectorEnEdicion && (
        <EditarSector sector={sectorEnEdicion} onClose={() => setSectorEnEdicion(null)} onSave={confirmarEdicion} />
      )}
    </div>
  )
}
