import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, StatusBadge } from '../../components'
import { listarReportesVecino } from '../../services/reportesVecino'
import useAuth from '../../hooks/useAuth'

const FILTROS = [
  { valor: 'todos', etiqueta: 'Todos' },
  { valor: 'pendiente', etiqueta: 'Pendientes' },
  { valor: 'en_atencion', etiqueta: 'En atención' },
  { valor: 'atendido', etiqueta: 'Atendidos' },
]

const fechaCorta = (fecha) => new Intl.DateTimeFormat('es-PE', {
  day: 'numeric', month: 'short', year: 'numeric',
}).format(new Date(fecha))

export default function MisReportes() {
  const { usuario } = useAuth()
  const [filtro, setFiltro] = useState('todos')
  const [reportes] = useState(() => listarReportesVecino(usuario))
  const visibles = filtro === 'todos' ? reportes : reportes.filter((reporte) => reporte.estado === filtro)

  return (
    <div className="space-y-7">
      <header className="flex flex-col justify-between gap-4 border-b-[3px] border-selva pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-extrabold uppercase tracking-[0.15em]">Seguimiento ciudadano</p>
          <h1 className="titular mt-2 text-4xl md:text-5xl">Mis reportes</h1>
          <p className="mt-3 font-semibold">Vista de demostración: consulta los reportes guardados en este navegador.</p>
        </div>
        <Link to="/vecino/reportes/nuevo" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-cota bg-cota px-4 py-2 text-center font-bold text-[#25243a] shadow-duro-sm transition hover:-translate-y-0.5 hover:bg-[#f8bf91] hover:shadow-duro">
          + Nuevo reporte
        </Link>
      </header>

      <section aria-label="Filtrar reportes" className="flex gap-2 overflow-x-auto pb-2">
        {FILTROS.map((opcion) => (
          <button
            key={opcion.valor}
            type="button"
            onClick={() => setFiltro(opcion.valor)}
            aria-pressed={filtro === opcion.valor}
            className={`shrink-0 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors ${filtro === opcion.valor ? 'border-cota bg-cota text-agua' : 'border-selva/15 bg-papel text-selva hover:bg-agua-fuerte'}`}
          >
            {opcion.etiqueta}
          </button>
        ))}
      </section>

      {visibles.length === 0 ? (
        <Card className="!shadow-duro-sm">
          <div className="py-5 text-center">
            <p className="titular text-2xl">No hay reportes en esta categoría</p>
            <p className="mt-2 font-semibold">Cuando envíes uno, podrás seguir aquí su atención.</p>
          </div>
        </Card>
      ) : (
        <section aria-label="Lista de reportes" className="grid gap-4 lg:grid-cols-2">
          {visibles.map((reporte) => (
            <Card key={reporte.id} className="!shadow-duro-sm">
              <article>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold uppercase tracking-wide">{reporte.id}</p>
                    <h2 className="titular mt-1 text-2xl">{reporte.tipo}</h2>
                  </div>
                  <StatusBadge status={reporte.estado} />
                </div>
                <dl className="mt-4 grid gap-3 border-t-2 border-selva pt-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-extrabold uppercase tracking-wide">Lugar</dt>
                    <dd className="font-bold">{reporte.sector}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-extrabold uppercase tracking-wide">Enviado</dt>
                    <dd className="font-bold">{fechaCorta(reporte.creadoEn)}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-extrabold uppercase tracking-wide">Descripción</dt>
                    <dd className="mt-1 leading-relaxed">{reporte.descripcion}</dd>
                  </div>
                </dl>
                {reporte.estado === 'en_atencion' && (
                  <p className="mt-4 border-l-4 border-cota bg-cota/20 px-3 py-2 text-sm font-bold">Estado de demostración: figura en seguimiento.</p>
                )}
                {reporte.estado === 'atendido' && (
                  <p className="mt-4 border-l-4 border-selva bg-agua px-3 py-2 text-sm font-bold">Estado de demostración: figura como atendido.</p>
                )}
              </article>
            </Card>
          ))}
        </section>
      )}

      <p className="text-xs font-semibold">Vista de demostración: los reportes se guardan en este navegador hasta conectar la API.</p>
    </div>
  )
}
