import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Button, Card, Field, StatusBadge } from '../../components'
import useAuth from '../../hooks/useAuth'
import { actualizarReporteBrigadista, obtenerReporteBrigadista } from '../../services/brigadista'

const fechaCompleta = (fecha) => new Intl.DateTimeFormat('es-PE', {
  dateStyle: 'long', timeStyle: 'short',
}).format(new Date(fecha))

export default function DetalleReporte() {
  const { id } = useParams()
  const { usuario } = useAuth()
  const [reporte, setReporte] = useState(() => obtenerReporteBrigadista(id))
  const [estado, setEstado] = useState(reporte?.estado ?? 'pendiente')
  const [accion, setAccion] = useState('')
  const [guardado, setGuardado] = useState(false)

  useEffect(() => {
    const actualizado = obtenerReporteBrigadista(id)
    setReporte(actualizado)
    setEstado(actualizado?.estado ?? 'pendiente')
    setGuardado(false)
  }, [id])

  if (!reporte) {
    return (
      <div className="space-y-5">
        <Alert type="aviso">No encontramos el reporte {id} en los datos de demostración.</Alert>
        <Link to="/brigadista/reportes" className="font-extrabold underline underline-offset-4">Volver a la bandeja</Link>
      </div>
    )
  }

  const guardarAccion = (event) => {
    event.preventDefault()
    const texto = accion.trim()
    if (!texto) return

    const actualizado = actualizarReporteBrigadista(id, {
      estado,
      acciones: [{
        id: `A-${Date.now()}`,
        texto,
        creadoEn: new Date().toISOString(),
        autor: usuario?.nombre ?? 'Brigadista',
      }, ...(reporte.acciones ?? [])],
    })
    setReporte(actualizado)
    setAccion('')
    setGuardado(true)
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link to="/brigadista/reportes" className="inline-flex min-h-10 items-center font-extrabold underline underline-offset-4">← Volver a reportes</Link>
      {guardado && <Alert type="ok">La acción y el estado se guardaron en esta vista de demostración.</Alert>}

      <Card className="!shadow-duro-sm">
        <div className="flex flex-col justify-between gap-4 border-b-[3px] border-selva pb-5 sm:flex-row sm:items-start">
          <div>
            <p className="font-extrabold uppercase tracking-[0.15em]">Detalle de incidencia · {reporte.id}</p>
            <h1 className="titular mt-2 text-3xl md:text-4xl">{reporte.tipo}</h1>
          </div>
          <StatusBadge status={reporte.estado} />
        </div>

        <dl className="grid gap-5 py-5 sm:grid-cols-2">
          <div><dt className="text-sm font-extrabold uppercase">Sector</dt><dd className="mt-1 text-lg font-bold">{reporte.sector}</dd></div>
          <div><dt className="text-sm font-extrabold uppercase">Recibido</dt><dd className="mt-1 font-bold">{fechaCompleta(reporte.creadoEn)}</dd></div>
          <div className="sm:col-span-2"><dt className="text-sm font-extrabold uppercase">Descripción del vecino</dt><dd className="mt-1 leading-relaxed">{reporte.descripcion}</dd></div>
        </dl>
      </Card>

      <Card title="Registrar atención" className="!shadow-duro-sm">
        <form onSubmit={guardarAccion} className="grid gap-5">
          <Field as="select" label="Estado del reporte" name="estado" value={estado} onChange={(event) => { setEstado(event.target.value); setGuardado(false) }}>
            <option value="pendiente">Pendiente</option>
            <option value="en_atencion">En atención</option>
            <option value="atendido">Atendido</option>
          </Field>
          <Field as="textarea" label="Acción realizada" name="accion" value={accion} onChange={(event) => { setAccion(event.target.value); setGuardado(false) }} placeholder="Describe la visita, coordinación o apoyo brindado." minLength={5} maxLength={400} required />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-semibold">El registro agrega una nota al historial del reporte.</p>
            <Button type="submit">Guardar atención</Button>
          </div>
        </form>
      </Card>

      <section>
        <h2 className="titular mb-4 text-2xl">Historial de atención</h2>
        {reporte.acciones?.length ? (
          <ol className="space-y-3">
            {reporte.acciones.map((item) => (
              <li key={item.id} className="border-l-[5px] border-selva bg-papel p-4 shadow-duro-sm">
                <p className="font-bold">{item.texto}</p>
                <p className="mt-2 text-sm font-semibold">{item.autor} · {fechaCompleta(item.creadoEn)}</p>
              </li>
            ))}
          </ol>
        ) : (
          <Card className="!shadow-duro-sm"><p className="font-semibold">Aún no hay acciones registradas para este reporte.</p></Card>
        )}
      </section>
    </div>
  )
}
