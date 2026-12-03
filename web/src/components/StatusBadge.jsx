const STYLES = {
  pendiente: 'bg-amarilla text-[#25243a] border-amarilla',
  en_atencion: 'bg-naranja text-[#25243a] border-naranja',
  atendido: 'bg-[#626b91] text-white border-[#626b91]',
  roja: 'bg-roja text-white border-roja',
  naranja: 'bg-naranja text-[#25243a] border-naranja',
  amarilla: 'bg-amarilla text-[#25243a] border-amarilla',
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
