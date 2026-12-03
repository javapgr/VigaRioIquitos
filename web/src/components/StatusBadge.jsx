const STYLES = {
  pendiente: 'bg-amber-100 text-amber-800',
  en_atencion: 'bg-blue-100 text-blue-800',
  atendido: 'bg-green-100 text-green-800',
  roja: 'bg-red-100 text-red-800',
  naranja: 'bg-orange-100 text-orange-800',
  amarilla: 'bg-yellow-100 text-yellow-800',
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
  const style = STYLES[status] ?? 'bg-slate-100 text-slate-700'
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${style}`}>
      {LABELS[status] ?? status}
    </span>
  )
}
