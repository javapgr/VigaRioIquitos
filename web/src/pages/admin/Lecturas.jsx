import { useCallback, useEffect, useState } from 'react'
import { Alert, Card, Table } from '../../components'
import { listarLecturas } from '../../services/lecturas'
import { formatearFechaApi } from '../../services/fecha'

export default function Lecturas() {
  const [lecturas, setLecturas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      setLecturas(await listarLecturas())
    } catch (err) {
      setError(err.mensaje ?? 'No se pudieron cargar las lecturas.')
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => { cargar() }, [cargar])

  const columnas = [
    { key: 'rio', header: 'Río' },
    { key: 'sector', header: 'Sector', render: (lectura) => lectura.sector ?? 'Todos los sectores del río' },
    { key: 'nivel', header: 'Nivel (m)', render: (lectura) => Number(lectura.nivel).toFixed(2) },
    { key: 'fuente', header: 'Fuente', render: (lectura) => lectura.fuente || 'Manual' },
    { key: 'medido_en', header: 'Fecha', render: (lectura) => formatearFechaApi(lectura.medido_en) },
  ]

  return (
    <div className="space-y-6">
      <header className="border-b border-selva/15 pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-cota">Monitoreo limnimétrico</p>
        <h1 className="titular mt-2 text-4xl md:text-5xl">Lecturas</h1>
        <p className="mt-3 text-selva/70">Historial de niveles registrados en los ríos y sectores.</p>
      </header>

      {error && <Alert type="error">{error}</Alert>}
      <Card title="Historial de lecturas">
        <Table columns={columnas} rows={lecturas} loading={cargando} emptyMessage="Todavía no hay lecturas registradas." />
        {error && <button type="button" onClick={cargar} className="mt-4 rounded-xl border border-selva/15 px-4 py-2 text-sm font-semibold hover:bg-agua-fuerte">Reintentar</button>}
      </Card>
    </div>
  )
}
