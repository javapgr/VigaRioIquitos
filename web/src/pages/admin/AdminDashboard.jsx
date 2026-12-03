import { useCallback, useEffect, useState } from 'react'
import { Alert, Button, Card, StatusBadge } from '../../components'
import { listarAlertas } from '../../services/alertas'
import { listarLecturas } from '../../services/lecturas'
import { formatearFechaApi } from '../../services/fecha'

const reportes = [
  { id: 'VR-0248', asunto: 'Agua ingresando a viviendas', sector: 'Belén · Pueblo Libre', hace: 'Hace 8 min', estado: 'pendiente', prioridad: 'Urgente' },
  { id: 'VR-0247', asunto: 'Vía inundada', sector: 'Punchana · Masusa', hace: 'Hace 21 min', estado: 'en_revision', prioridad: 'Alta' },
  { id: 'VR-0246', asunto: 'Solicitud de sacos de arena', sector: 'San Juan · Santo Tomás', hace: 'Hace 46 min', estado: 'atendido', prioridad: 'Media' },
  { id: 'VR-0245', asunto: 'Alerta por crecimiento del río', sector: 'Iquitos · Bajo Nanay', hace: 'Hace 1 h', estado: 'pendiente', prioridad: 'Alta' },
]

const RIOS = ['Amazonas', 'Itaya', 'Nanay']

const tendencia = [32, 42, 37, 55, 48, 63, 57, 72, 68, 83, 76, 91]

function resolverRecurso(anterior, resultado, nombre) {
  if (resultado.status === 'fulfilled' && Array.isArray(resultado.value)) {
    return { datos: resultado.value, cargando: false, error: '' }
  }

  return {
    ...anterior,
    cargando: false,
    error: resultado.reason?.mensaje ?? `No se pudieron consultar ${nombre}.`,
  }
}

function Metric({ label, value, detail, marker, tone = 'bg-papel' }) {
  return (
    <Card className={`!shadow-duro-sm ${tone}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-extrabold uppercase tracking-wide">{label}</p>
          <p className="titular mt-2 text-4xl">{value}</p>
          <p className="mt-2 text-sm font-bold">{detail}</p>
        </div>
        <span className="grid h-10 w-10 place-items-center rounded-xl border border-selva/20 bg-cota text-xl font-black text-agua" aria-hidden="true">{marker}</span>
      </div>
    </Card>
  )
}

export default function AdminDashboard() {
  const [periodo, setPeriodo] = useState('7 días')
  const [recursosApi, setRecursosApi] = useState({
    alertas: { datos: null, cargando: true, error: '' },
    lecturas: { datos: null, cargando: true, error: '' },
  })

  const cargarDatosApi = useCallback(async () => {
    setRecursosApi((actual) => ({
      alertas: { ...actual.alertas, cargando: true, error: '' },
      lecturas: { ...actual.lecturas, cargando: true, error: '' },
    }))
    const [resultadoAlertas, resultadoLecturas] = await Promise.allSettled([
      listarAlertas(),
      listarLecturas(),
    ])
    setRecursosApi((actual) => ({
      alertas: resolverRecurso(actual.alertas, resultadoAlertas, 'las alertas'),
      lecturas: resolverRecurso(actual.lecturas, resultadoLecturas, 'las lecturas'),
    }))
  }, [])

  useEffect(() => { cargarDatosApi() }, [cargarDatosApi])

  const { alertas, lecturas } = recursosApi
  const hayErrorApi = !!(alertas.error || lecturas.error)
  const hayDatosApi = alertas.datos !== null || lecturas.datos !== null
  const cargandoApi = alertas.cargando || lecturas.cargando
  const estadoConexion = hayErrorApi
    ? hayDatosApi ? 'Datos parciales o desactualizados' : 'API no disponible'
    : cargandoApi ? hayDatosApi ? 'Actualizando datos' : 'Consultando API'
      : 'API disponible'

  return (
    <div className="entra space-y-8">
      <section className="flex flex-col justify-between gap-4 border-b-[3px] border-selva pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-extrabold uppercase tracking-[0.15em]">Centro de operaciones · Iquitos</p>
          <h1 className="titular mt-2 text-4xl md:text-5xl">Resumen general</h1>
          <p className="mt-3 max-w-2xl text-selva/70">Lecturas y alertas actuales desde la API; reportes y actividad de brigadas son datos de demostración.</p>
        </div>
        <div className="flex items-center gap-2 border-[3px] border-selva bg-papel px-3 py-2 font-extrabold" role="status" aria-live="polite">
          <span className={`h-3 w-3 rounded-full ring-2 ring-selva ${hayErrorApi ? 'bg-roja' : cargandoApi ? 'bg-amarilla' : 'bg-oliva'}`} aria-hidden="true" />
          {estadoConexion} - metricas parciales de demo
        </div>
      </section>

      <section aria-label="Indicadores principales" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Reportes recibidos" value="248" detail="+18% frente a la semana pasada" marker="↗" />
        <Metric label="Pendientes de atención" value="32" detail="8 requieren atención urgente" marker="!" tone="!bg-amarilla !text-agua" />
        <Metric
          label="Alertas activas"
          value={alertas.datos === null ? alertas.cargando ? '...' : 'N/D' : alertas.datos.length}
          detail={alertas.error ? alertas.datos ? 'Conteo anterior; no se pudo actualizar' : 'No se pudo consultar la API' : 'Conteo recibido desde la API'}
          marker="A"
        />
        <Metric label="Brigadistas en campo" value="12" detail="4 brigadas desplegadas hoy" marker="⌖" />
      </section>

      <section className="grid items-start gap-6 xl:grid-cols-[1.35fr_1fr]">
        <Card title="Última lectura por río" className="!shadow-duro-sm">
          {alertas.error && <Alert type="error">{alertas.datos ? `Alertas desactualizadas: ${alertas.error}` : alertas.error}</Alert>}
          {lecturas.error && <Alert type="error">{lecturas.datos ? `Lecturas desactualizadas: ${lecturas.error}` : lecturas.error}</Alert>}
          {hayErrorApi && <Button variant="plain" className="mt-3" onClick={cargarDatosApi}>Reintentar</Button>}
          <div className="grid gap-3 sm:grid-cols-3">
            {RIOS.map((rio) => {
              const lectura = (lecturas.datos ?? [])
                .filter((item) => item.rio === rio)
                .sort((a, b) => new Date(b.medido_en) - new Date(a.medido_en))[0]
              const alerta = (alertas.datos ?? []).find((item) => item.rio === rio)
              return (
                <article key={rio} className="rounded-2xl border border-selva/10 bg-agua/70 p-4">
                  <h3 className="font-bold">Río {rio}</h3>
                  {lecturas.cargando && lecturas.datos === null ? <p className="mt-3 text-sm text-selva/60">Consultando lecturas...</p> : lecturas.error && lecturas.datos === null ? <p className="mt-3 text-sm text-roja">No se pudo confirmar si hay lecturas.</p> : lectura ? (
                    <>
                      <p className="titular mt-3 text-3xl">{Number(lectura.nivel).toFixed(2)} <span className="text-base">m</span></p>
                      <p className="mt-1 text-xs text-selva/60">{lectura.sector || 'Lectura general del río'}</p>
                      <p className="mt-2 text-xs text-selva/60">{formatearFechaApi(lectura.medido_en)}</p>
                    </>
                  ) : <p className="mt-3 text-sm text-selva/60">Sin lecturas registradas.</p>}
                  <div className="mt-3">
                    {alertas.cargando && alertas.datos === null ? <span className="text-xs text-selva/60">Consultando alertas...</span>
                      : alertas.error && alertas.datos === null ? <span className="text-xs text-roja">No se pudo confirmar el nivel de alerta.</span>
                        : alerta ? <StatusBadge status={alerta.color} /> : <span className="text-xs text-selva/60">Sin alerta activa</span>}
                  </div>
                </article>
              )
            })}
          </div>
        </Card>

        <Card className="!shadow-duro-sm">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-extrabold uppercase tracking-wide">Actividad ciudadana · demo</p>
              <h2 className="titular mt-1 text-2xl">Reportes recibidos</h2>
            </div>
            <label className="text-sm font-extrabold">
              <span className="sr-only">Periodo del gráfico</span>
              <select value={periodo} onChange={(event) => setPeriodo(event.target.value)} className="border-[3px] border-selva bg-white px-2 py-1">
                <option>7 días</option><option>30 días</option>
              </select>
            </label>
          </div>
          <div className="flex h-40 items-end gap-2 border-b-[3px] border-l-[3px] border-selva px-2 pt-3" role="img" aria-label={`Gráfico de reportes recibidos durante ${periodo}`}>
            {tendencia.map((altura, index) => (
              <div key={index} className="group relative flex h-full flex-1 items-end">
                <div className="w-full border-2 border-selva bg-cota transition-colors group-hover:bg-amarilla" style={{ height: `${periodo === '30 días' ? Math.min(altura + (index % 3) * 7, 98) : altura}%` }} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs font-bold"><span>Hace {periodo === '7 días' ? '7 días' : '30 días'}</span><span>Hoy</span></div>
          <p className="mt-4 font-bold">Tendencia al alza en los reportes de inundación.</p>
        </Card>
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-extrabold uppercase tracking-[0.15em]">Seguimiento operativo</p>
            <h2 className="titular mt-1 text-3xl">Reportes recientes · demo</h2>
          </div>
          <p className="text-sm font-bold">Últimos 4 registros</p>
        </div>
        <div className="overflow-x-auto border-[3px] border-selva bg-papel shadow-duro-sm">
          <table className="min-w-[680px] w-full text-left">
            <thead className="bg-selva text-agua"><tr>{['Código', 'Incidencia', 'Sector', 'Prioridad', 'Estado'].map((heading) => <th key={heading} className="px-4 py-3 text-sm font-extrabold">{heading}</th>)}</tr></thead>
            <tbody>
              {reportes.map((reporte) => {
                return (
                  <tr key={reporte.id} className="border-t-2 border-selva hover:bg-cota/30">
                    <td className="px-4 py-3 font-black">{reporte.id}<span className="block text-xs font-semibold">{reporte.hace}</span></td>
                    <td className="px-4 py-3 font-bold">{reporte.asunto}</td>
                    <td className="px-4 py-3">{reporte.sector}</td>
                    <td className="px-4 py-3 font-extrabold">{reporte.prioridad}</td>
                    <td className="px-4 py-3"><StatusBadge status={reporte.estado === 'en_revision' ? 'en_atencion' : reporte.estado} /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
