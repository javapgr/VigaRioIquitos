import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Card, Field } from '../../components'
import useConsulta from '../../hooks/useConsulta'
import { crearReporte, tiposReporte } from '../../services/reportes'
import { listarSectores } from '../../services/sectores'

export default function NuevoReporte() {
  const sectores = useConsulta(listarSectores)
  const [formulario, setFormulario] = useState({ tipo: '', sectorId: '', descripcion: '' })
  const [reporte, setReporte] = useState(null)
  const [error, setError] = useState('')
  const [errorDescripcion, setErrorDescripcion] = useState('')
  const [guardando, setGuardando] = useState(false)
  const envio = useRef(false)

  function cambiar(event) {
    const { name, value } = event.target
    setFormulario((actual) => ({ ...actual, [name]: value }))
    setReporte(null)
    setError('')
    if (name === 'descripcion') setErrorDescripcion('')
  }

  async function enviar(event) {
    event.preventDefault()
    if (envio.current) return
    const descripcion = formulario.descripcion.trim()
    if (descripcion.length < 10 || descripcion.length > 2000) {
      setErrorDescripcion('Escribe entre 10 y 2000 caracteres.')
      return
    }

    envio.current = true
    setGuardando(true)
    setError('')
    try {
      const creado = await crearReporte({ ...formulario, sectorId: Number(formulario.sectorId), descripcion })
      setReporte(creado)
      setFormulario({ tipo: '', sectorId: '', descripcion: '' })
    } catch (fallo) {
      const status = fallo.response?.status
      setError(status && status < 500
        ? fallo.mensaje ?? 'El servidor rechazó el reporte.'
        : 'No se pudo confirmar el envío. Consulta Mis reportes antes de reintentar.')
    } finally {
      envio.current = false
      setGuardando(false)
    }
  }

  const disponibles = (sectores.datos ?? []).filter((sector) => Number(sector.activo) === 1)
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="border-b-[3px] border-selva pb-5">
        <h1 className="titular text-4xl md:text-5xl">Nuevo reporte</h1>
        <p className="mt-3 font-semibold">Describe la incidencia y selecciona el sector donde ocurre.</p>
      </header>
      {reporte && <Alert type="ok">Reporte #{reporte.id} enviado. <Link to={`/vecino/reportes/${reporte.id}`} className="underline">Ver reporte e historial</Link></Alert>}
      {error && <Alert type="error">{error}</Alert>}
      {sectores.error && <Alert type="error">{sectores.error} <Button variant="plain" onClick={sectores.recargar}>Reintentar sectores</Button></Alert>}
      {sectores.datos && !disponibles.length && <Alert type="aviso">No hay sectores activos para registrar reportes.</Alert>}
      <Card title="Datos del reporte" className="!shadow-duro-sm">
        <form onSubmit={enviar} className="grid gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field as="select" label="Tipo de incidencia" name="tipo" value={formulario.tipo} onChange={cambiar} disabled={guardando} required>
              <option value="">Selecciona una opción</option>
              {Object.entries(tiposReporte).map(([valor, etiqueta]) => <option key={valor} value={valor}>{etiqueta}</option>)}
            </Field>
            <Field as="select" label="Sector" name="sectorId" value={formulario.sectorId} onChange={cambiar} required disabled={guardando || !disponibles.length}>
              <option value="">{sectores.cargando ? 'Cargando sectores…' : 'Selecciona un sector'}</option>
              {disponibles.map((sector) => <option key={sector.id} value={sector.id}>{sector.nombre} · {sector.distrito}</option>)}
            </Field>
          </div>
          <Field as="textarea" label="Descripción" name="descripcion" value={formulario.descripcion} onChange={cambiar} disabled={guardando}
            placeholder="Describe la situación. Evita incluir datos personales." maxLength={2000} required error={errorDescripcion} />
          <Button type="submit" disabled={guardando || !disponibles.length}>{guardando ? 'Enviando…' : 'Enviar reporte'}</Button>
        </form>
      </Card>
      <Link to="/vecino/reportes" className="font-bold underline">Mis reportes</Link>
    </div>
  )
}
