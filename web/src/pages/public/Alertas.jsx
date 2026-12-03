import { useEffect, useState } from 'react'
import { Button, Modal, Pagination, StatusBadge, Table } from '../../components'
import { listarAlertasPublicas } from '../../services/alertas'
import { formatearFechaApi } from '../../services/fecha'

const PAGE_SIZE = 8

const RESUMEN = [
  { color: 'roja', label: 'Rojas', style: 'border-roja bg-roja text-white' },
  { color: 'naranja', label: 'Naranjas', style: 'border-naranja bg-naranja text-[#25243a]' },
  { color: 'amarilla', label: 'Amarillas', style: 'border-amarilla bg-amarilla text-[#25243a]' },
]

export default function Alertas() {
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)

  const [resultado, setResultado] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    listarAlertasPublicas(controller.signal)
      .then((alertas) => {
        if (!controller.signal.aborted) setResultado({ alertas })
      })
      .catch(() => {
        if (!controller.signal.aborted) setResultado({ error: 'No se pudieron cargar las alertas activas.' })
      })
    return () => controller.abort()
  }, [])

  const alertas = resultado?.alertas ?? []
  const totalPages = Math.ceil(alertas.length / PAGE_SIZE)
  const rows = alertas.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const columns = [
    { key: 'sector', header: 'Sector', render: (row) => <span className="font-medium">{row.sector}</span> },
    { key: 'rio', header: 'Río' },
    { key: 'color', header: 'Nivel de alerta', render: (row) => <StatusBadge status={row.color} /> },
    {
      key: 'acciones',
      header: '',
      render: (row) => (
        <Button variant="plain" className="!px-3 !py-1.5" onClick={() => setSelected(row)}>
          Ver detalle
        </Button>
      ),
    },
  ]

  return (
    <div className="entra space-y-7">
      <header className="border-b border-selva/10 pb-6">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-selva/60">VigíaRío · Monitoreo ciudadano</p>
        <h1 className="titular text-4xl sm:text-5xl md:text-6xl">Alertas por sector</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-selva/70">
          Consulta las alertas activas por sector. Amarillo y naranja son avisos preventivos y no indican por sí solos que se haya superado la cota.
        </p>
      </header>

      {resultado?.alertas && <section aria-label="Resumen de alertas" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {RESUMEN.map((item) => (
          <div key={item.color} className={`rounded-2xl border p-4 shadow-duro-sm md:p-5 ${item.style}`}>
            <div className="titular text-4xl md:text-5xl">
              {alertas.filter((alerta) => alerta.color === item.color).length}
            </div>
            <div className="mt-1 text-sm font-semibold">Alertas {item.label.toLowerCase()}</div>
          </div>
        ))}
      </section>}

      <section aria-label="Alertas por sector">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-selva/55">Detalle territorial</p>
            <h2 className="mt-1 text-xl font-semibold">Alertas activas</h2>
          </div>
          {resultado?.alertas && <p className="text-sm text-selva/60">{alertas.length} alertas</p>}
        </div>
        <Table columns={columns} rows={rows} loading={!resultado} error={resultado?.error} emptyMessage="No hay alertas activas." />
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </section>

      <Modal
        open={!!selected}
        title={selected?.sector ?? 'Detalle de alerta'}
        onClose={() => setSelected(null)}
        footer={<Button variant="plain" onClick={() => setSelected(null)}>Cerrar</Button>}
      >
        {selected && (
          <div className="space-y-3">
            <p className="text-sm text-selva/65">Río {selected.rio}</p>
            <StatusBadge status={selected.color} />
            <p className="text-sm text-selva/70">Lectura: {selected.nivel} m</p>
            <p className="text-sm text-selva/70">Emitida: {formatearFechaApi(selected.creada_en)}</p>
          </div>
        )}
      </Modal>
    </div>
  )
}
