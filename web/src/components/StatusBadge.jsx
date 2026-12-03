const STYLES = {
  pendiente: 'bg-cota',
  en_atencion: 'bg-agua-fuerte',
  atendido: 'bg-white',
  roja: 'bg-roja text-white',
  naranja: 'bg-naranja',
  amarilla: 'bg-amarilla',
}

const LABELS = {
  pendiente: 'Pendiente',
  en_atencion: 'En atención',
  atendido: 'Atendido',
  roja: 'Alerta roja',
  naranja: 'Alerta naranja',
  amarilla: 'Alerta amarilla',
}

export default function StatusBadge({ status }) {
  const style = STYLES[status] ?? 'bg-white'
  return (
    <span
      className={`inline-block border-2 border-selva px-2 py-0.5 text-sm font-extrabold ${style}`}
    >
      {LABELS[status] ?? status}
    </span>
  )
}
