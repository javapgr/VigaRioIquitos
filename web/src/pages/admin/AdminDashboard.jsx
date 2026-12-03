import { useCallback, useEffect, useState } from 'react'
import { Alert, Button, Card, StatusBadge } from '../../components'
import { listarAlertas } from '../../services/alertas'
import { listarLecturas } from '../../services/lecturas'
import { formatearFechaApi } from '../../services/fecha'
import useAuth from '../../hooks/useAuth'
import EstadisticasAdmin from './EstadisticasAdmin'

const RIOS = ['Amazonas', 'Itaya', 'Nanay']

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

export default function AdminDashboard() {
  const { usuario } = useAuth()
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
          <p className="mt-3 max-w-2xl text-selva/70">Monitoreo de lecturas y alertas activas.</p>
        </div>
        <div className="flex items-center gap-2 border-[3px] border-selva bg-papel px-3 py-2 font-extrabold" role="status" aria-live="polite">
          <span className={`h-3 w-3 rounded-full ring-2 ring-selva ${hayErrorApi ? 'bg-roja' : cargandoApi ? 'bg-amarilla' : 'bg-oliva'}`} aria-hidden="true" />
          {estadoConexion}
        </div>
      </section>

      <section>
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
      </section>
      {usuario?.rol === 'admin' && <EstadisticasAdmin />}
    </div>
  )
}
