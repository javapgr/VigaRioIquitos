import api from './api'

export async function listarUsuarios(filtros = {}) {
  const { data } = await api.get('/usuarios', { params: filtros })
  return data.usuarios ?? []
}

export async function actualizarUsuario(id, cambios) {
  const { data } = await api.patch(`/usuarios/${id}`, cambios)
  return data.usuario
}
