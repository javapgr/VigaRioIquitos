export function formatearFechaApi(valor, opciones = { dateStyle: 'medium', timeStyle: 'short' }) {
  if (!valor) return '—'
  const fechaSql = typeof valor === 'string' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(valor)
  const fecha = new Date(fechaSql ? `${valor.replace(' ', 'T')}Z` : valor)
  if (Number.isNaN(fecha.getTime())) return String(valor)
  return new Intl.DateTimeFormat('es-PE', opciones).format(fecha)
}
