import api from './api'

export async function iniciarSesion({ email, password }) {
  const { data } = await api.post('/auth/login', { email, password })
  return data // { usuario, token }
}

export async function registrarVecino({ nombre, email, password }) {
  const { data } = await api.post('/auth/registro', { nombre, email, password })
  return data // { usuario, token }
}

export async function obtenerPerfil() {
  const { data } = await api.get('/auth/perfil')
  return data // { usuario }
}
