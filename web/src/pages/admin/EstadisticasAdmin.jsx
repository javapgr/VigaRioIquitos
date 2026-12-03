import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Card, Field, StatusBadge, Table } from '../../components'
import useConsulta from '../../hooks/useConsulta'
import { consultarEstadisticas } from '../../services/estadisticas'
import { formatearFechaApi } from '../../services/fecha'
import { listarSectores } from '../../services/sectores'
import { estadosReporte, tiposReporte } from '../../services/reportes'
import { GraficoLecturas, GraficoReportes } from './GraficosEstadisticas'

const colores = { roja: 'Roja', naranja: 'Naranja', amarilla: 'Amarilla' }

export default function EstadisticasAdmin() {
  const [sectorId, setSectorId] = useState('')
  const [rio, setRio] = useState('')
  const [ordenPendientes, setOrdenPendientes] = useState('desc')
  const consultar = useCallback((signal) => consultarEstadisticas({ sectorId: sectorId || undefined, rio: rio || undefined }, signal), [sectorId, rio])
  const consulta = useConsulta(consultar)
  const sectores = useConsulta(listarSectores)
  const rios = [...new Set((sectores.datos ?? []).map((sector) => sector.rio))].sort()
  const stats = consulta.datos
  const sentido = ordenPendientes === 'asc' ? 1 : -1
  const resumen = (stats?.resumen ?? []).toSorted((a, b) =>
    sentido * (Number(a.reportes_pendientes) - Number(b.reportes_pendientes)) || a.sector_id - b.sector_id,
  )
  const minutos = (valor) => valor == null ? '—' : `${Number(valor).toLocaleString('es-PE')} min`

  return (
    <section aria-labelledby="titulo-estadisticas" className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="titulo-estadisticas" className="titular text-3xl">Estadísticas administrativas</h2>
        <div className="flex flex-wrap gap-4">
          <Button variant="plain" onClick={consulta.recargar} disabled={consulta.cargando}>Actualizar estadísticas</Button>
          <Link to="/admin/reportes" className="self-center font-bold underline">Consultar reportes</Link>
        </div>
      </header>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field as="select" id="filtro-rio" name="rio" label="Río del resumen y lecturas" value={rio} onChange={(event) => { setRio(event.target.value); setSectorId('') }} disabled={!sectores.datos}>
          <option value="">Todos</option>
          {rios.map((nombre) => <option key={nombre} value={nombre}>{nombre}</option>)}
        </Field>
        <Field as="select" id="filtro-sector" name="sectorId" label="Sector del resumen y lecturas" value={sectorId} onChange={(event) => setSectorId(event.target.value)} disabled={!sectores.datos}>
          <option value="">Todos</option>
          {(sectores.datos ?? []).filter((sector) => !rio || sector.rio === rio).map((sector) => <option key={sector.id} value={sector.id}>{sector.nombre}</option>)}
        </Field>
      </div>
      {sectores.error && <Alert type="error">{sectores.error} <Button variant="plain" onClick={sectores.recargar}>Reintentar sectores</Button></Alert>}
      {consulta.cargando && <p role="status">Cargando estadísticas…</p>}
      {consulta.error && <Alert type="error">{consulta.error} <Button variant="plain" onClick={consulta.recargar}>Reintentar estadísticas</Button></Alert>}
      {stats && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Card title="Reportes recibidos"><p className="titular text-3xl">{stats.reportesPorEstado.reduce((total, fila) => total + Number(fila.total), 0)}</p></Card>
            <Card title="Reportes pendientes"><p className="titular text-3xl">{stats.reportesPendientes}</p></Card>
            <Card title="Atendidos hoy"><p className="titular text-3xl">{stats.atendidosHoy}</p></Card>
            <Card title="Promedio de primera atención"><p className="titular text-3xl">{minutos(stats.promedioAtencionMinutos)}</p></Card>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card title="Alertas activas por color">
              <dl>{Object.entries(colores).map(([color, etiqueta]) => (
                <div key={color} className="flex items-center justify-between py-2">
                  <dt><StatusBadge status={color} /> <span className="sr-only">{etiqueta}</span></dt>
                  <dd>{stats.alertasPorColor.find((fila) => fila.color === color)?.total ?? 0}</dd>
                </div>
              ))}</dl>
            </Card>
            <Card title="Reportes por tipo y estado" className="min-w-0">
              <GraficoReportes reportes={stats.reportesPorTipoEstado} />
              <Table rows={stats.reportesPorTipoEstado} columns={[
                { key: 'tipo', header: 'Tipo', render: (fila) => tiposReporte[fila.tipo] },
                { key: 'estado', header: 'Estado', render: (fila) => estadosReporte[fila.estado] },
                { key: 'total', header: 'Total' },
              ]} />
            </Card>
            <Card title="Primera atención por tipo">
              <Table rows={stats.promedioAtencionPorTipo} columns={[
                { key: 'tipo', header: 'Tipo', render: (fila) => tiposReporte[fila.tipo] },
                { key: 'promedio', header: 'Promedio', render: (fila) => minutos(fila.promedio_minutos_hasta_primera_atencion) },
                { key: 'reportes_con_atencion', header: 'Reportes' },
              ]} />
            </Card>
            <Card title="Resumen por sector">
              <Field as="select" name="ordenPendientes" label="Ordenar por reportes pendientes" className="mb-4"
                value={ordenPendientes} onChange={(event) => setOrdenPendientes(event.target.value)}>
                <option value="desc">De mayor a menor</option>
                <option value="asc">De menor a mayor</option>
              </Field>
              <Table rows={resumen} columns={[
                { key: 'sector', header: 'Sector' }, { key: 'rio', header: 'Río' },
                { key: 'total_reportes', header: 'Reportes' }, { key: 'reportes_pendientes', header: 'Pendientes' },
                { key: 'reportes_atendidos', header: 'Atendidos' }, { key: 'alertas_activas', header: 'Alertas' },
              ]} />
            </Card>
            <Card title="Últimas 15 lecturas por río" className="min-w-0">
              <GraficoLecturas lecturas={stats.lecturasRecientes} />
              <Table rows={stats.lecturasRecientes} columns={[
                { key: 'rio', header: 'Río' }, { key: 'nivel', header: 'Nivel (m)' },
                { key: 'medido_en', header: 'Medición', render: (fila) => formatearFechaApi(fila.medido_en) },
              ]} />
            </Card>
            <Card title="Niveles diarios">
              <Table rows={stats.niveles} columns={[
                { key: 'fecha', header: 'Fecha' }, { key: 'nivel_promedio', header: 'Promedio (m)' },
                { key: 'nivel_minimo', header: 'Mínimo (m)' }, { key: 'nivel_maximo', header: 'Máximo (m)' },
              ]} />
            </Card>
          </div>
        </>
      )}
    </section>
  )
}
