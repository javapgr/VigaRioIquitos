/**
 * columns: [{ key, header, render?(row) }]
 * Maneja los estados de carga, vacío y error.
 */
export default function Table({
  columns,
  rows,
  loading = false,
  error = null,
  emptyMessage = 'No hay datos para mostrar.',
}) {
  if (loading) {
    return <p className="py-8 text-center text-slate-500">Cargando...</p>
  }
  if (error) {
    return (
      <p className="rounded bg-red-50 py-4 text-center text-red-700">
        {typeof error === 'string' ? error : 'Ocurrió un error al cargar los datos.'}
      </p>
    )
  }
  if (!rows || rows.length === 0) {
    return <p className="py-8 text-center text-slate-500">{emptyMessage}</p>
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-slate-100 text-slate-600">
          <tr>
            {columns.map((c) => (
              <th key={c.key} className="px-4 py-2 font-medium">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row, i) => (
            <tr key={row.id ?? i} className="hover:bg-slate-50">
              {columns.map((c) => (
                <td key={c.key} className="px-4 py-2">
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
