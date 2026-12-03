import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, Pagination, StatusBadge, Table } from '../../components'
import { listarReportesBrigadista } from '../../services/brigadista'

const POR_PAGINA = 5
const FILTROS = [
  { valor: 'todos', etiqueta: 'Todos' },
  { valor: 'pendiente', etiqueta: 'Pendientes' },
  { valor: 'en_atencion', etiqueta: 'En atención' },
  { valor: 'atendido', etiqueta: 'Atendidos' },
]

export default function BandejaReportes() {
  const [filtro, setFiltro] = useState('todos')
  const [busqueda, setBusqueda] = useState('')
  const [pagina, setPagina] = useState(1)
  const reportes = useMemo(() => listarReportesBrigadista(), [])
  const filtrados = reportes.filter((reporte) => {
    const coincideEstado = filtro === 'todos' || reporte.estado === filtro
    const texto = `${reporte.id} ${reporte.tipo} ${reporte.sector} ${reporte.descripcion}`.toLocaleLowerCase('es')
    return coincideEstado && texto.includes(busqueda.trim().toLocaleLowerCase('es'))
  })
  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA))
  const paginaActual = Math.min(pagina, totalPaginas)
  const visibles = filtrados.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA)

  const columnas = [
    { key: 'id', header: 'Reporte', render: (reporte) => <><span className="font-black">{reporte.id}</span><span className="block text-xs font-semibold">{new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(reporte.creadoEn))}</span></> },
    { key: 'tipo', header: 'Incidencia', render: (reporte) => <span className="font-bold">{reporte.tipo}</span> },
    { key: 'sector', header: 'Sector' },
    { key: 'estado', header: 'Estado', render: (reporte) => <StatusBadge status={reporte.estado} /> },
    { key: 'detalle', header: '', render: (reporte) => <Link to={`/brigadista/reportes/${reporte.id}`} className="font-extrabold underline underline-offset-4">Abrir</Link> },
  ]

  return (
    <div className="space-y-7">
      <header className="flex flex-col justify-between gap-4 border-b-[3px] border-selva pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-extrabold uppercase tracking-[0.15em]">Centro de operaciones · Iquitos</p>
          <h1 className="titular mt-2 text-4xl md:text-5xl">Bandeja de reportes</h1>
          <p className="mt-3 font-semibold">Prioriza las incidencias y registra cada acción de la brigada.</p>
        </div>
        <Link to="/brigadista/lecturas/nueva" className="inline-flex min-h-11 items-center justify-center border-[3px] border-selva bg-cota px-4 py-2 text-center font-extrabold shadow-duro-sm hover:-translate-y-0.5 hover:shadow-duro">+ Registrar lectura</Link>
      </header>

      <section aria-label="Resumen de reportes" className="grid gap-3 sm:grid-cols-3">
        {[
          { etiqueta: 'Pendientes', total: reportes.filter((reporte) => reporte.estado === 'pendiente').length, color: '!bg-[#ffdc45] !text-[#17231b]' },
          { etiqueta: 'En atención', total: reportes.filter((reporte) => reporte.estado === 'en_atencion').length, color: '!bg-agua-fuerte !text-selva' },
          { etiqueta: 'Atendidos', total: reportes.filter((reporte) => reporte.estado === 'atendido').length, color: '!bg-cota !text-agua' },
        ].map((dato) => (
          <Card key={dato.etiqueta} className={`!shadow-duro-sm ${dato.color}`}>
            <p className="text-sm font-extrabold uppercase tracking-wide">{dato.etiqueta}</p>
            <p className="titular mt-1 text-4xl">{dato.total}</p>
          </Card>
        ))}
      </section>

      <Card className="!shadow-duro-sm">
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
          <label className="block font-extrabold" htmlFor="buscar-reporte">Buscar por código, incidencia o sector
            <input id="buscar-reporte" value={busqueda} onChange={(event) => { setBusqueda(event.target.value); setPagina(1) }} placeholder="Ej. VR-0248 o Belén" className="mt-1 w-full rounded-xl border border-selva/20 bg-agua/70 px-3 py-2.5 font-bold placeholder:font-medium placeholder:text-selva/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cota" />
          </label>
          <p className="font-bold">{filtrados.length} {filtrados.length === 1 ? 'reporte' : 'reportes'}</p>
        </div>
        <div className="mt-5 flex gap-2 overflow-x-auto pb-2" aria-label="Filtrar por estado">
          {FILTROS.map((opcion) => (
            <button key={opcion.valor} type="button" aria-pressed={filtro === opcion.valor} onClick={() => { setFiltro(opcion.valor); setPagina(1) }} className={`shrink-0 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors ${filtro === opcion.valor ? 'border-cota bg-cota text-agua' : 'border-selva/15 bg-papel text-selva hover:bg-agua-fuerte'}`}>
              {opcion.etiqueta}
            </button>
          ))}
        </div>
        <Table columns={columnas} rows={visibles} emptyMessage="No encontramos reportes con esos filtros." />
        <Pagination page={paginaActual} totalPages={totalPaginas} onChange={setPagina} />
      </Card>
      <p className="text-xs font-semibold">Vista de demostración: los cambios se guardan en este navegador hasta conectar la API.</p>
    </div>
  )
}
