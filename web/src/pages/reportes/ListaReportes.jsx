import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Field, Pagination, StatusBadge, Table } from '../../components'
import useConsulta from '../../hooks/useConsulta'
import { estadosReporte, listarReportes, tiposReporte } from '../../services/reportes'
import { listarSectores } from '../../services/sectores'
import { formatearFechaApi } from '../../services/fecha'

const porPagina = 10

export default function ListaReportes({ base, titulo, vecino = false }) {
  const [filtros, setFiltros] = useState({ estado: '', tipo: '', sector: '', page: 1 })
  const consultar = useCallback((signal) => {
    const { estado, tipo, sector, page } = filtros
    return listarReportes({ estado: estado || undefined, tipo: tipo || undefined, sector: sector || undefined, page, limit: porPagina }, signal)
  }, [filtros])
  const lista = useConsulta(consultar)
  const sectores = useConsulta(listarSectores)
  const paginas = Math.max(1, Math.ceil((lista.datos?.paginacion.total ?? 0) / porPagina))

  function cambiar(event) {
    const { name, value } = event.target
    setFiltros((actual) => ({ ...actual, [name]: value, page: 1 }))
  }

  const columnas = [
    { key: 'id', header: 'Reporte', render: (reporte) => `#${reporte.id}` },
    { key: 'tipo', header: 'Incidencia', render: (reporte) => tiposReporte[reporte.tipo] },
    { key: 'sector', header: 'Sector' },
    { key: 'creado_en', header: 'Recibido', render: (reporte) => formatearFechaApi(reporte.creado_en) },
    { key: 'estado', header: 'Estado', render: (reporte) => <StatusBadge status={reporte.estado} /> },
    { key: 'detalle', header: 'Historial', render: (reporte) => <Link to={`${base}/${reporte.id}`} className="font-bold underline" aria-label={`Ver reporte ${reporte.id}`}>Ver detalle</Link> },
  ]

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-selva pb-5">
        <h1 className="titular text-4xl md:text-5xl">{titulo}</h1>
        {vecino && <Link to={`${base}/nuevo`} className="font-bold underline">Nuevo reporte</Link>}
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field as="select" label="Estado" name="estado" value={filtros.estado} onChange={cambiar}>
          <option value="">Todos</option>
          {Object.entries(estadosReporte).map(([id, etiqueta]) => <option key={id} value={id}>{etiqueta}</option>)}
        </Field>
        <Field as="select" label="Tipo" name="tipo" value={filtros.tipo} onChange={cambiar}>
          <option value="">Todos</option>
          {Object.entries(tiposReporte).map(([id, etiqueta]) => <option key={id} value={id}>{etiqueta}</option>)}
        </Field>
        <Field as="select" label="Sector" name="sector" value={filtros.sector} onChange={cambiar} disabled={!sectores.datos}>
          <option value="">Todos</option>
          {(sectores.datos ?? []).map((sector) => <option key={sector.id} value={sector.id}>{sector.nombre}</option>)}
        </Field>
      </div>
      {sectores.error && <Alert type="error">{sectores.error} <Button variant="plain" onClick={sectores.recargar}>Reintentar sectores</Button></Alert>}
      <Table columns={columnas} rows={lista.datos?.reportes} loading={lista.cargando} error={lista.error} emptyMessage="No hay reportes para estos filtros." />
      {lista.error && <Button variant="plain" onClick={lista.recargar}>Reintentar reportes</Button>}
      {lista.datos && filtros.page > paginas && <Button variant="plain" onClick={() => setFiltros((actual) => ({ ...actual, page: paginas }))}>Volver a la última página</Button>}
      {lista.datos && filtros.page <= paginas && <Pagination page={filtros.page} totalPages={paginas} onChange={(page) => setFiltros((actual) => ({ ...actual, page }))} />}
    </div>
  )
}
