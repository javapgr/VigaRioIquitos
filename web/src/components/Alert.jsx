const TYPES = {
  error: 'border-red-200 bg-red-50 text-red-900',
  aviso: 'border-naranja bg-amarilla text-[#25243a]',
  ok: 'border-emerald-200 bg-emerald-50 text-emerald-950',
  info: 'border-selva/10 bg-agua-fuerte text-selva',
}

export default function Alert({ type = 'info', children }) {
  return (
    <div role="alert" className={`rounded-2xl border px-4 py-3 text-sm font-medium ${TYPES[type]}`}>
      {children}
    </div>
  )
}
