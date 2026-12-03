import Button from './Button'

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null

  return (
    <div className="mt-6 flex items-center justify-between gap-3">
      <Button variant="plain" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Anterior
      </Button>
      <span className="font-extrabold">
        Página {page} de {totalPages}
      </span>
      <Button variant="plain" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        Siguiente
      </Button>
    </div>
  )
}
