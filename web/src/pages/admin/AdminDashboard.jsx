import { useState } from 'react'
import { mockAlertas } from '../../services/mockData'
import Card from '../../components/Card'
import StatusBadge from '../../components/StatusBadge'

const reportes = [
  { id: 'VR-0248', asunto: 'Agua ingresando a viviendas', sector: 'Belén · Pueblo Libre', hace: 'Hace 8 min', estado: 'pendiente', prioridad: 'Urgente' },
  { id: 'VR-0247', asunto: 'Vía inundada', sector: 'Punchana · Masusa', hace: 'Hace 21 min', estado: 'en_revision', prioridad: 'Alta' },
  { id: 'VR-0246', asunto: 'Solicitud de sacos de arena', sector: 'San Juan · Santo Tomás', hace: 'Hace 46 min', estado: 'atendido', prioridad: 'Media' },
  { id: 'VR-0245', asunto: 'Alerta por crecimiento del río', sector: 'Iquitos · Bajo Nanay', hace: 'Hace 1 h', estado: 'pendiente', prioridad: 'Alta' },
]

const niveles = [
  { rio: 'Amazonas', nivel: 116.42, variacion: '+12 cm', estado: 'Alerta naranja', ancho: '74%' },
  { rio: 'Itaya', nivel: 116.08, variacion: '+8 cm', estado: 'Alerta amarilla', ancho: '52%' },
  { rio: 'Nanay', nivel: 114.86, variacion: '+3 cm', estado: 'Nivel normal', ancho: '31%' },
]

const tendencia = [32, 42, 37, 55, 48, 63, 57, 72, 68, 83, 76, 91]

function Metric({ label, value, detail, marker, tone = 'bg-papel' }) {
  return (
    <Card className={`!shadow-duro-sm ${tone}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-extrabold uppercase tracking-wide">{label}</p>
          <p className="titular mt-2 text-4xl">{value}</p>
          <p className="mt-2 text-sm font-bold">{detail}</p>
        </div>
        <span className="grid h-10 w-10 place-items-center border-[3px] border-selva bg-cota text-xl font-black" aria-hidden="true">{marker}</span>
      </div>
    </Card>
  )
}

export default function AdminDashboard() {
  const [periodo, setPeriodo] = useState('7 días')
  const alertasActivas = mockAlertas.filter((alerta) => alerta.color !== 'amarilla').length

  return (
    <div className="entra space-y-8">
      <section className="flex flex-col justify-between gap-4 border-b-[3px] border-selva pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-extrabold uppercase tracking-[0.15em]">Centro de operaciones · Iquitos</p>
          <h1 className="titular mt-2 text-4xl md:text-5xl">Resumen general</h1>
          <p className="mt-3 max-w-2xl font-semibold">Estado de los ríos, reportes ciudadanos y actividad de las brigadas.</p>
        </div>
        <div className="flex items-center gap-2 border-[3px] border-selva bg-papel px-3 py-2 font-extrabold">
          <span className="h-3 w-3 rounded-full bg-cota ring-2 ring-selva" aria-hidden="true" />
          Datos de demostración
        </div>
      </section>

      <section aria-label="Indicadores principales" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Reportes recibidos" value="248" detail="+18% frente a la semana pasada" marker="↗" />
        <Metric label="Pendientes de atención" value="32" detail="8 requieren atención urgente" marker="!" tone="bg-amarilla" />
        <Metric label="Alertas activas" value={alertasActivas} detail="En los ríos Amazonas, Itaya y Nanay" marker="≈" />
        <Metric label="Brigadistas en campo" value="12" detail="4 brigadas desplegadas hoy" marker="⌖" />
      </section>

      <section className="grid items-start gap-6 xl:grid-cols-[1.35fr_1fr]">
        <Card title="Nivel de los ríos" className="!shadow-duro-sm">
          <div className="space-y-6">
            {niveles.map((item) => (
              <div key={item.rio}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-black">Río {item.rio}</h3>
                    <p className="text-sm font-semibold">{item.nivel} m s. n. m. <span className="ml-2">{item.variacion} hoy</span></p>
                  </div>
                  <span className="border-2 border-selva bg-papel px-2 py-1 text-xs font-extrabold">{item.estado}</span>
                </div>
                <div className="h-4 border-2 border-selva bg-agua" role="meter" aria-label={`Nivel del río ${item.rio}`} aria-valuemin="0" aria-valuemax="100" aria-valuenow={Number.parseInt(item.ancho, 10)}>
                  <div className="h-full border-r-2 border-selva bg-cota" style={{ width: item.ancho }} />
                </div>
              </div>
            ))}
            <p className="border-t-2 border-selva pt-3 text-sm font-bold">Última lectura: hoy, 11:30 a. m. · Fuente: estaciones limnimétricas</p>
          </div>
        </Card>

        <Card className="!shadow-duro-sm">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-extrabold uppercase tracking-wide">Actividad ciudadana</p>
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
            <h2 className="titular mt-1 text-3xl">Reportes recientes</h2>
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
