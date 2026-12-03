import { useCallback, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Button, Card, Field, StatusBadge } from '../../components'
import useConsulta from '../../hooks/useConsulta'
import { formatearFechaApi } from '../../services/fecha'
import { consultarReporte, estadosReporte, registrarAtencion, tiposReporte } from '../../services/reportes'

const siguienteEstado = { pendiente: 'en_atencion', en_atencion: 'atendido' }

function VistaReporte({ id, volver, brigadista }) {
  const consultar = useCallback((signal) => consultarReporte(id, signal), [id])
  const consulta = useConsulta(consultar)
  const [comentario, setComentario] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [guardado, setGuardado] = useState(false)
  const [error, setError] = useState('')
  const envio = useRef(false)
  const reporte = consulta.datos?.reporte
  const destino = siguienteEstado[reporte?.estado]

  async function guardar(event) {
    event.preventDefault()
    if (envio.current || !destino || !brigadista) return
    envio.current = true
    setGuardando(true)
    setGuardado(false)
    setError('')
    try {
      await registrarAtencion(id, destino, comentario.trim() || undefined)
      setGuardado(true)
      setComentario('')
      consulta.recargar()
    } catch (fallo) {
      setError(fallo.mensaje ?? 'No se pudo confirmar la atención. Verifica el historial antes de reintentar.')
      consulta.recargar()
    } finally {
      envio.current = false
      setGuardando(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link to={volver} className="inline-flex min-h-10 items-center font-bold underline">Volver a reportes</Link>
      {guardado && <Alert type="ok">Atención registrada.</Alert>}
      {error && <Alert type="error">{error}</Alert>}
      {consulta.cargando && <p role="status">Cargando reporte e historial…</p>}
      {consulta.error && <Alert type="error">{consulta.error} <Button variant="plain" onClick={consulta.recargar}>Reintentar</Button></Alert>}
      {reporte && (
        <>
          <Card className="!shadow-duro-sm">
            <div className="flex flex-wrap justify-between gap-3">
              <h1 className="titular text-3xl md:text-4xl">Reporte #{reporte.id} · {tiposReporte[reporte.tipo]}</h1>
              <StatusBadge status={reporte.estado} />
            </div>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div><dt className="font-bold">Sector</dt><dd>{reporte.sector}</dd></div>
              <div><dt className="font-bold">Recibido</dt><dd>{formatearFechaApi(reporte.creado_en)}</dd></div>
              <div className="min-w-0 sm:col-span-2"><dt className="font-bold">Descripción</dt><dd className="whitespace-pre-wrap [overflow-wrap:anywhere]">{reporte.descripcion}</dd></div>
            </dl>
          </Card>
          {brigadista && destino && (
            <Card title="Registrar atención" className="!shadow-duro-sm">
              <form onSubmit={guardar} className="grid gap-4">
                <Field as="textarea" label="Comentario de atención (opcional)" name="comentario" value={comentario}
                  disabled={guardando} maxLength={2000} onChange={(event) => setComentario(event.target.value)} />
                <Button type="submit" disabled={guardando}>
                  {guardando ? 'Registrando…' : destino === 'en_atencion' ? 'Iniciar atención' : 'Marcar como atendido'}
                </Button>
              </form>
            </Card>
          )}
          <section>
            <h2 className="titular mb-4 text-2xl">Historial de atención</h2>
            {consulta.datos.atenciones.length ? (
              <ol className="space-y-3">
                {consulta.datos.atenciones.map((item) => (
                  <li key={item.id} className="border-l-[5px] border-selva bg-papel p-4 shadow-duro-sm">
                    <p className="font-bold">{estadosReporte[item.estado_anterior]} → {estadosReporte[item.estado_nuevo]}</p>
                    <p className="text-sm">{item.atendido_por_nombre} · {formatearFechaApi(item.atendido_en)}</p>
                    {item.comentario && <p className="mt-2 whitespace-pre-wrap [overflow-wrap:anywhere]">{item.comentario}</p>}
                  </li>
                ))}
              </ol>
            ) : <p>Aún no hay atenciones registradas para este reporte.</p>}
          </section>
        </>
      )}
    </div>
  )
}

export default function DetalleReporte({ volver, brigadista = false }) {
  const { id } = useParams()
  return <VistaReporte key={id} id={id} volver={volver} brigadista={brigadista} />
}
