import api from './api'

export async function listarAlertas({ activa = true } = {}) {
  const { data } = await api.get('/alertas', { params: { activa } })
  return data.alertas ?? []
}

export async function listarAlertasPublicas(signal) {
  const response = await fetch('/api/alertas/publicas', { signal })
  if (!response.ok) throw new Error('No se pudieron cargar las alertas activas.')
  const { alertas } = await response.json()
  return alertas
}
