export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null

  const btn =
    'rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <div className="mt-4 flex items-center justify-between">
      <button className={btn} disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Anterior
      </button>
      <span className="text-sm text-slate-600">
        Página {page} de {totalPages}
      </span>
      <button className={btn} disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        Siguiente
      </button>
    </div>
  )
}
