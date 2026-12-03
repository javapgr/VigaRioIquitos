import api from './api'

export async function listarSectores() {
  const { data } = await api.get('/sectores')
  return data.sectores ?? []
}

export async function crearSector(sector) {
  const { data } = await api.post('/sectores', sector)
  return data.sector
}

export async function actualizarSector(id, cambios) {
  const { data } = await api.patch(`/sectores/${id}`, cambios)
  return data.sector
}
