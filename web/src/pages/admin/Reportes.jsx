import { useState } from 'react'
import Button from '../../components/Button'
import Card from '../../components/Card'
import Modal from '../../components/Modal'
import StatusBadge from '../../components/StatusBadge'

const REPORTES = [
  { id: 'VR-0248', tipo: 'Inundación de vivienda', distrito: 'Belén', sector: 'Pueblo Libre', descripcion: 'El agua está entrando por la parte posterior de tres viviendas. Las familias necesitan apoyo para proteger sus pertenencias.', estado: 'pendiente', recibido: '2026-12-03T10:18:00-05:00', prioridad: 'Urgente' },
  { id: 'VR-0247', tipo: 'Vía inundada', distrito: 'Punchana', sector: 'Masusa', descripcion: 'El acceso al pasaje está cubierto de agua y dificulta el tránsito de los vecinos.', estado: 'en_atencion', recibido: '2026-12-03T09:42:00-05:00', prioridad: 'Alta' },
  { id: 'VR-0246', tipo: 'Solicitud de víveres', distrito: 'San Juan', sector: 'Santo Tomás', descripcion: 'Una familia solicita alimentos no perecibles y agua segura.', estado: 'pendiente', recibido: '2026-12-03T08:56:00-05:00', prioridad: 'Media' },
  { id: 'VR-0245', tipo: 'Solicitud de evacuación', distrito: 'Belén', sector: 'Zona baja', descripcion: 'Una persona adulta mayor requiere apoyo para trasladarse a una zona segura.', estado: 'pendiente', recibido: '2026-12-03T08:20:00-05:00', prioridad: 'Urgente' },
  { id: 'VR-0244', tipo: 'Vivienda afectada', distrito: 'Iquitos', sector: 'Bajo Nanay', descripcion: 'Se reportan daños en el piso y las paredes de una vivienda.', estado: 'atendido', recibido: '2026-12-02T16:35:00-05:00', prioridad: 'Alta' },
  { id: 'VR-0243', tipo: 'Solicitud de agua potable', distrito: 'Punchana', sector: 'Nuevo Versalles', descripcion: 'El sector necesita agua segura para las familias de la zona.', estado: 'en_atencion', recibido: '2026-12-02T15:12:00-05:00', prioridad: 'Media' },
  { id: 'VR-0242', tipo: 'Vía inundada', distrito: 'Belén', sector: '9 de Octubre', descripcion: 'La calle está anegada luego de las lluvias de la mañana.', estado: 'atendido', recibido: '2026-12-02T12:24:00-05:00', prioridad: 'Media' },
]

const FILTROS = [
  { valor: 'todos', nombre: 'Todos' },
  { valor: 'pendiente', nombre: 'Pendientes' },
  { valor: 'en_atencion', nombre: 'En atención' },
  { valor: 'atendido', nombre: 'Atendidos' },
]

function fechaCorta(valor) {
  return new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(valor))
}

function Detalle({ reporte }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-extrabold">{reporte.id} · {new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(reporte.recibido))}</p>
        <StatusBadge status={reporte.estado} />
      </div>
      <dl className="grid gap-4 border-y-2 border-selva py-4 sm:grid-cols-2">
        <div><dt className="text-xs font-extrabold uppercase tracking-wide">Incidencia</dt><dd className="mt-1 font-bold">{reporte.tipo}</dd></div>
        <div><dt className="text-xs font-extrabold uppercase tracking-wide">Prioridad</dt><dd className="mt-1 font-bold">{reporte.prioridad}</dd></div>
        <div className="sm:col-span-2"><dt className="text-xs font-extrabold uppercase tracking-wide">Ubicación</dt><dd className="mt-1 font-bold">{reporte.distrito} · {reporte.sector}</dd></div>
        <div className="sm:col-span-2"><dt className="text-xs font-extrabold uppercase tracking-wide">Descripción</dt><dd className="mt-1 leading-relaxed">{reporte.descripcion}</dd></div>
      </dl>
      <p className="text-sm font-semibold">El seguimiento de atención se registra desde la bandeja del brigadista.</p>
    </div>
  )
}

export default function Reportes() {
  const [filtroEstado, setFiltroEstado] = useState('todos')
  const [filtroDistrito, setFiltroDistrito] = useState('todos')
  const [busqueda, setBusqueda] = useState('')
  const [seleccionado, setSeleccionado] = useState(null)
  const distritos = [...new Set(REPORTES.map((reporte) => reporte.distrito))]
  const reportes = REPORTES.filter((reporte) => {
    const coincideEstado = filtroEstado === 'todos' || reporte.estado === filtroEstado
    const coincideDistrito = filtroDistrito === 'todos' || reporte.distrito === filtroDistrito
    const texto = `${reporte.id} ${reporte.tipo} ${reporte.distrito} ${reporte.sector}`.toLocaleLowerCase('es')
    return coincideEstado && coincideDistrito && texto.includes(busqueda.trim().toLocaleLowerCase('es'))
  })
  const totales = {
    todos: REPORTES.length,
    pendiente: REPORTES.filter((reporte) => reporte.estado === 'pendiente').length,
    en_atencion: REPORTES.filter((reporte) => reporte.estado === 'en_atencion').length,
    atendido: REPORTES.filter((reporte) => reporte.estado === 'atendido').length,
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-col justify-between gap-4 border-b-[3px] border-selva pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-extrabold uppercase tracking-[0.15em]">Coordinación · Iquitos</p>
          <h1 className="titular mt-2 text-4xl md:text-5xl">Reportes ciudadanos</h1>
          <p className="mt-3 max-w-2xl font-semibold">Consulta las incidencias recibidas y su estado de atención por distrito.</p>
        </div>
        <span className="border-[3px] border-selva bg-papel px-3 py-2 text-sm font-extrabold">Datos de demostración</span>
      </header>

      <section aria-label="Resumen de reportes" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { texto: 'Reportes recibidos', cantidad: totales.todos, estilo: 'bg-papel' },
          { texto: 'Pendientes', cantidad: totales.pendiente, estilo: 'bg-amarilla' },
          { texto: 'En atención', cantidad: totales.en_atencion, estilo: 'bg-agua-fuerte' },
          { texto: 'Atendidos', cantidad: totales.atendido, estilo: 'bg-cota' },
        ].map((dato) => (
          <Card key={dato.texto} className={`!shadow-duro-sm ${dato.estilo}`}>
            <p className="text-sm font-extrabold uppercase tracking-wide">{dato.texto}</p>
            <p className="titular mt-2 text-4xl">{dato.cantidad}</p>
          </Card>
        ))}
      </section>

      <Card className="!shadow-duro-sm">
        <div className="grid gap-4 md:grid-cols-[1fr_230px] md:items-end">
          <label htmlFor="buscar-reportes" className="block font-extrabold">
            Buscar por código, incidencia o sector
            <input id="buscar-reportes" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Ej. VR-0248 o Belén" className="mt-1 w-full border-[3px] border-selva bg-white px-3 py-2 font-bold placeholder:font-medium placeholder:text-selva/50" />
          </label>
          <label htmlFor="distrito-reportes" className="block font-extrabold">
            Distrito
            <select id="distrito-reportes" value={filtroDistrito} onChange={(event) => setFiltroDistrito(event.target.value)} className="mt-1 w-full border-[3px] border-selva bg-white px-3 py-2 font-bold">
              <option value="todos">Todos los distritos</option>
              {distritos.map((distrito) => <option key={distrito} value={distrito}>{distrito}</option>)}
            </select>
          </label>
        </div>

        <div className="mt-5 flex gap-2 overflow-x-auto pb-2" aria-label="Filtrar por estado">
          {FILTROS.map((filtro) => (
            <button key={filtro.valor} type="button" aria-pressed={filtroEstado === filtro.valor} onClick={() => setFiltroEstado(filtro.valor)} className={`shrink-0 border-[3px] border-selva px-3 py-2 text-sm font-extrabold ${filtroEstado === filtro.valor ? 'bg-selva text-papel' : 'bg-white hover:bg-cota'}`}>
              {filtro.nombre}
            </button>
          ))}
        </div>

        <div className="mb-3 mt-4 flex items-center justify-between gap-3">
          <h2 className="titular text-2xl">Listado de reportes</h2>
          <p className="text-sm font-bold">{reportes.length} resultados</p>
        </div>

        {reportes.length === 0 ? (
          <p className="border-[3px] border-selva bg-papel p-8 text-center font-bold shadow-duro">No hay reportes que coincidan con esos filtros.</p>
        ) : (
          <>
            <div className="hidden overflow-x-auto border-[3px] border-selva bg-papel md:block">
              <table className="min-w-full text-left">
                <thead className="bg-selva text-agua"><tr>{['Código', 'Incidencia', 'Distrito y sector', 'Recibido', 'Prioridad', 'Estado', ''].map((titulo) => <th key={titulo} className="px-4 py-3 text-sm font-extrabold">{titulo}</th>)}</tr></thead>
                <tbody>
                  {reportes.map((reporte) => (
                    <tr key={reporte.id} className="border-t-2 border-selva hover:bg-cota/30">
                      <td className="px-4 py-3 font-black">{reporte.id}</td>
                      <td className="px-4 py-3 font-bold">{reporte.tipo}</td>
                      <td className="px-4 py-3">{reporte.distrito} · {reporte.sector}</td>
                      <td className="px-4 py-3">{fechaCorta(reporte.recibido)}</td>
                      <td className="px-4 py-3 font-extrabold">{reporte.prioridad}</td>
                      <td className="px-4 py-3"><StatusBadge status={reporte.estado} /></td>
                      <td className="px-4 py-3"><button type="button" onClick={() => setSeleccionado(reporte)} className="font-extrabold underline underline-offset-4">Ver detalle</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-3 md:hidden">
              {reportes.map((reporte) => (
                <article key={reporte.id} className="border-[3px] border-selva bg-papel p-4 shadow-duro-sm">
                  <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-xs font-extrabold">{reporte.id}</p><h3 className="titular mt-1 text-xl">{reporte.tipo}</h3></div><StatusBadge status={reporte.estado} /></div>
                  <p className="mt-3 font-bold">{reporte.distrito} · {reporte.sector}</p>
                  <p className="mt-1 text-sm font-semibold">{fechaCorta(reporte.recibido)} · Prioridad {reporte.prioridad.toLowerCase()}</p>
                  <button type="button" onClick={() => setSeleccionado(reporte)} className="mt-3 min-h-10 font-extrabold underline underline-offset-4">Ver detalle</button>
                </article>
              ))}
            </div>
          </>
        )}
      </Card>

      <Modal open={!!seleccionado} title={seleccionado ? `Reporte ${seleccionado.id}` : 'Detalle del reporte'} onClose={() => setSeleccionado(null)} footer={<Button variant="plain" onClick={() => setSeleccionado(null)}>Cerrar</Button>}>
        {seleccionado && <Detalle reporte={seleccionado} />}
      </Modal>
      <p className="text-xs font-semibold">Vista de demostración. Los datos reales se conectarán en la tarea de integración API.</p>
    </div>
  )
}
