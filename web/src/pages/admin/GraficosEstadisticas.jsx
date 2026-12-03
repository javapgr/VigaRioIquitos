import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatearFechaApi } from '../../services/fecha'
import { estadosReporte, tiposReporte } from '../../services/reportes'

const coloresEstado = {
  pendiente: 'var(--color-amarilla)',
  en_atencion: 'var(--color-cota)',
  atendido: 'var(--color-selva)',
}

const estiloEje = { fontSize: 11, fill: 'var(--color-selva)' }
const fechaEje = (valor) => formatearFechaApi(valor, { day: 'numeric', month: 'short' })

export function GraficoLecturas({ lecturas }) {
  const porRio = new Map()
  // La API ordena las últimas lecturas de cada río de más reciente a más antigua.
  for (const { rio, nivel, medido_en } of lecturas) {
    if (!porRio.has(rio)) porRio.set(rio, [])
    porRio.get(rio).push({ nivel: Number(nivel), fecha: medido_en })
  }

  return Array.from(porRio, ([rio, datos]) => (
    <figure key={rio} aria-label={`Serie hidrológica del río ${rio}`} className="mb-5 min-w-0">
      <figcaption className="mb-2 font-bold">Río {rio}</figcaption>
      <ResponsiveContainer width="100%" height={230} minWidth={0}>
        <LineChart data={datos.reverse()} margin={{ right: 12 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-agua-fuerte)" vertical={false} />
          <XAxis dataKey="fecha" tickFormatter={fechaEje} tick={estiloEje} minTickGap={18} />
          <YAxis unit=" m" width={54} domain={['auto', 'auto']} tick={estiloEje} />
          <Tooltip labelFormatter={(fecha) => formatearFechaApi(fecha)} formatter={(nivel) => [`${nivel} m`, 'Nivel']} />
          <Line dataKey="nivel" stroke="var(--color-cota)" strokeWidth={3} dot={{ r: 3 }} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </figure>
  ))
}

export function GraficoReportes({ reportes }) {
  if (!reportes.length) return null

  const datos = Object.entries(tiposReporte).map(([tipo, etiqueta]) => ({
    tipo: etiqueta,
    ...Object.fromEntries(Object.keys(estadosReporte).map((estado) => [
      estado, Number(reportes.find((fila) => fila.tipo === tipo && fila.estado === estado)?.total ?? 0),
    ])),
  }))

  return (
    <figure aria-label="Barras de reportes por tipo y estado" className="mb-5 min-w-0">
      <ResponsiveContainer width="100%" height={260} minWidth={0}>
        <BarChart data={datos} margin={{ right: 8 }} barGap={2}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-agua-fuerte)" vertical={false} />
          <XAxis dataKey="tipo" tick={estiloEje} />
          <YAxis allowDecimals={false} width={35} tick={estiloEje} />
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: '0.75rem' }} />
          {Object.entries(estadosReporte).map(([estado, etiqueta]) => (
            <Bar key={estado} dataKey={estado} name={etiqueta} fill={coloresEstado[estado]} isAnimationActive={false} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </figure>
  )
}
