/**
 * columns: [{ key, header, render?(row) }]
 * Maneja los estados de carga, vacío y error.
 */
const box = 'rounded-2xl border border-selva/10 bg-papel p-8 text-center font-medium text-selva/70 shadow-duro-sm'

export default function Table({
  columns,
  rows,
  loading = false,
  error = null,
  emptyMessage = 'No hay datos para mostrar.',
}) {
  if (loading) return <p className={box}>Cargando datos…</p>
  if (error) {
    return (
      <p className={`${box} border-red-200 bg-red-50 text-red-900`}>
        {typeof error === 'string' ? error : 'No se pudieron cargar los datos. Intenta de nuevo.'}
      </p>
    )
  }
  if (!rows || rows.length === 0) return <p className={box}>{emptyMessage}</p>

  return (
    <div className="overflow-x-auto rounded-2xl border border-selva/10 bg-papel shadow-duro-sm">
      <table className="min-w-full text-left">
        <thead className="bg-agua text-selva/70">
          <tr>
            {columns.map((c) => (
              <th key={c.key} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id ?? i} className="border-t border-selva/10 transition-colors hover:bg-agua/70">
              {columns.map((c) => (
                <td key={c.key} className="px-4 py-3">
                  {c.render ? c.render(row) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
