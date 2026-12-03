const STYLES = {
  pendiente: 'bg-amber-50 text-amber-900 border-amber-200',
  en_atencion: 'bg-orange-50 text-orange-900 border-orange-200',
  atendido: 'bg-emerald-50 text-emerald-900 border-emerald-200',
  roja: 'bg-[#e53935] text-white border-red-400',
  naranja: 'bg-[#ff8f00] text-[#17231b] border-orange-300',
  amarilla: 'bg-[#ffdc45] text-[#17231b] border-yellow-300',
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
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${style}`}
    >
      {LABELS[status] ?? status}
    </span>
  )
}
