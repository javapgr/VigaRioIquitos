import api from './api'

export async function listarAlertas({ activa = true } = {}) {
  const { data } = await api.get('/alertas', { params: { activa } })
  return data.alertas ?? []
}
