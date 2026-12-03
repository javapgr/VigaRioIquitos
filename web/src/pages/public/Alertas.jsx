import { useState } from 'react'
import { Table, Modal, StatusBadge, Pagination, Button } from '../../components'
import { mockAlertas } from '../../services/mockData'

const PAGE_SIZE = 8

const RESUMEN = [
  { color: 'roja', label: 'Rojas', bg: 'bg-roja text-white' },
  { color: 'naranja', label: 'Naranjas', bg: 'bg-naranja' },
  { color: 'amarilla', label: 'Amarillas', bg: 'bg-amarilla' },
]

export default function Alertas() {
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)

  const totalPages = Math.ceil(mockAlertas.length / PAGE_SIZE)
  const rows = mockAlertas.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const columns = [
    { key: 'sector', header: 'Sector' },
    { key: 'rio', header: 'Río' },
    { key: 'color', header: 'Alerta', render: (r) => <StatusBadge status={r.color} /> },
    {
      key: 'acciones',
      header: '',
      render: (r) => (
        <Button variant="plain" className="!px-3 !py-1" onClick={() => setSelected(r)}>
          Ver detalle
        </Button>
      ),
    },
  ]

  return (
    <div>
      <h1 className="titular text-4xl sm:text-5xl md:text-7xl">Alertas activas</h1>
      <p className="mt-3 max-w-xl text-lg font-bold">
        Sectores de Iquitos donde el río ya superó la cota. Sin datos personales.
      </p>

      <div className="mt-8 grid grid-cols-3 gap-3 md:gap-5">
        {RESUMEN.map((r) => (
          <div key={r.color} className={`border-[3px] border-selva p-3 shadow-duro md:p-5 ${r.bg}`}>
            <div className="titular text-4xl md:text-6xl">
              {mockAlertas.filter((a) => a.color === r.color).length}
            </div>
            <div className="mt-1 font-extrabold">{r.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <Table columns={columns} rows={rows} />
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      <Modal
        open={!!selected}
        title={selected?.sector}
        onClose={() => setSelected(null)}
        footer={<Button onClick={() => setSelected(null)}>Cerrar</Button>}
      >
        {selected && (
          <p className="text-lg font-bold">
            Río {selected.rio} · <StatusBadge status={selected.color} />
          </p>
        )}
      </Modal>
    </div>
  )
}
