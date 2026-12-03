const TYPES = {
  error: 'bg-roja text-white',
  aviso: 'bg-amarilla',
  ok: 'bg-cota',
  info: 'bg-agua-fuerte',
}

export default function Alert({ type = 'info', children }) {
  return (
    <div role="alert" className={`border-[3px] border-selva px-4 py-3 font-extrabold ${TYPES[type]}`}>
      {children}
    </div>
  )
}
