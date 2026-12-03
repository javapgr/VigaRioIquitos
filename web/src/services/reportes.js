import api from './api'

export const tiposReporte = {
  inundacion: 'Inundación',
  desborde: 'Desborde',
  residuos: 'Residuos',
  otro: 'Otro',
}

export const estadosReporte = {
  pendiente: 'Pendiente',
  en_atencion: 'En atención',
  atendido: 'Atendido',
}

export async function listarReportes(params, signal) {
  const { data } = await api.get('/reportes', { params, signal })
  return data
}

export async function crearReporte(reporte) {
  const { data } = await api.post('/reportes', reporte)
  return data.reporte
}

export async function consultarReporte(id, signal) {
  const [detalle, historial] = await Promise.all([
    api.get(`/reportes/${id}`, { signal }),
    api.get(`/reportes/${id}/atenciones`, { signal }),
  ])
  return { reporte: detalle.data.reporte, atenciones: historial.data.atenciones }
}

export async function registrarAtencion(id, estado, comentario) {
  const { data } = await api.patch(`/reportes/${id}/estado`, { estado, comentario })
  return data.reporte
}
