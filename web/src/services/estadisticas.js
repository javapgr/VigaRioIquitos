import api from './api'

export async function consultarEstadisticas(params, signal) {
  const { data } = await api.get('/estadisticas', { params, signal })
  return data.estadisticas
}
