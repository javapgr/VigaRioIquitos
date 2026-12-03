/**
 * columns: [{ key, header, render?(row) }]
 * Maneja los estados de carga, vacío y error.
 */
const box = 'border-[3px] border-selva bg-papel p-8 text-center font-bold shadow-duro'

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
      <p className={`${box} bg-roja text-white`}>
        {typeof error === 'string' ? error : 'No se pudieron cargar los datos. Intenta de nuevo.'}
      </p>
    )
  }
  if (!rows || rows.length === 0) return <p className={box}>{emptyMessage}</p>

  return (
    <div className="overflow-x-auto border-[3px] border-selva bg-papel shadow-duro">
      <table className="min-w-full text-left">
        <thead className="bg-selva text-agua">
          <tr>
            {columns.map((c) => (
              <th key={c.key} className="px-4 py-3 font-extrabold">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id ?? i} className="border-t-2 border-selva hover:bg-cota/40">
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
