import axios from 'axios'

export const STORAGE_KEY = 'vigiario_sesion'

export function leerSesion() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const sesion = raw ? JSON.parse(raw) : null
    if (!sesion || typeof sesion !== 'object') return { token: null, usuario: null }
    return { token: sesion.token ?? null, usuario: sesion.usuario ?? null }
  } catch {
    return { token: null, usuario: null }
  }
}

export function guardarSesion(sesion) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sesion))
  } catch {
    /* sin almacenamiento disponible */
  }
}

export function borrarSesion() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* sin almacenamiento disponible */
  }
}

const api = axios.create({ baseURL: '/api' })

// Agrega el token Bearer a cada petición
api.interceptors.request.use((config) => {
  const { token } = leerSesion()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Manejo centralizado de errores
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status
    const url = error.config?.url ?? ''
    const esAuth = url.includes('/auth/login') || url.includes('/auth/registro')

    // Token vencido o inválido: cerrar sesión (no en login, donde 401 = credenciales malas)
    if (status === 401 && !esAuth) {
      borrarSesion()
      window.dispatchEvent(new Event('auth:expirada'))
    }

    error.mensaje =
      error.response?.data?.mensaje ??
      (error.response
        ? 'Ocurrió un error inesperado. Intenta de nuevo.'
        : 'No se pudo conectar con el servidor. Revisa tu conexión.')
    error.detalles = error.response?.data?.detalles ?? []
    return Promise.reject(error)
  },
)

export default api
