import { useState } from 'react'
import { Table, Modal, StatusBadge, Pagination } from '../../components'
import { mockAlertas } from '../../services/mockData'

const PAGE_SIZE = 8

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
        <button className="text-sky-700 hover:underline" onClick={() => setSelected(r)}>
          Ver
        </button>
      ),
    },
  ]

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Alertas activas</h1>
      <Table columns={columns} rows={rows} />
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />

      <Modal
        open={!!selected}
        title={selected?.sector}
        onClose={() => setSelected(null)}
        footer={
          <button
            className="rounded bg-sky-700 px-4 py-2 text-sm text-white hover:bg-sky-800"
            onClick={() => setSelected(null)}
          >
            Cerrar
          </button>
        }
      >
        {selected && (
          <p className="text-sm">
            Río {selected.rio}: <StatusBadge status={selected.color} />
          </p>
        )}
      </Modal>
    </div>
  )
}
