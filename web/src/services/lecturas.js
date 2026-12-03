import api from './api'

export async function listarLecturas(filtros = {}) {
  const { data } = await api.get('/lecturas', { params: filtros })
  return data.lecturas ?? []
}

export async function crearLectura(lectura) {
  const { data } = await api.post('/lecturas', lectura)
  return data.resultado
}
