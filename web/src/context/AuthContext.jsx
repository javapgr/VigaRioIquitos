import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext'
import { borrarSesion, guardarSesion, leerSesion } from '../services/api'
import { iniciarSesion, obtenerPerfil, registrarVecino } from '../services/auth'

export default function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(leerSesion)
  const token = sesion.token
  const [estadoSesion, setEstadoSesion] = useState(() => (leerSesion()?.token ? 'verificando' : 'lista'))
  const [errorVerificacion, setErrorVerificacion] = useState('')
  const [intentoVerificacion, setIntentoVerificacion] = useState(0)

  const abrirSesion = useCallback((data) => {
    const nueva = { token: data.token, usuario: data.usuario }
    guardarSesion(nueva)
    setSesion(nueva)
    setEstadoSesion('lista')
    setErrorVerificacion('')
    return data.usuario
  }, [])

  const login = useCallback(async (credenciales) => abrirSesion(await iniciarSesion(credenciales)), [abrirSesion])
  const registro = useCallback(async (datos) => abrirSesion(await registrarVecino(datos)), [abrirSesion])

  const logout = useCallback(() => {
    borrarSesion()
    setSesion({ token: null, usuario: null })
    setEstadoSesion('lista')
    setErrorVerificacion('')
  }, [])

  const reintentarVerificacion = useCallback(() => {
    setErrorVerificacion('')
    setEstadoSesion('verificando')
    setIntentoVerificacion((actual) => actual + 1)
  }, [])

  // El interceptor borra el token y avisa si el servidor responde 401.
  useEffect(() => {
    const alExpirar = () => {
      setSesion({ token: null, usuario: null })
      setEstadoSesion('lista')
      setErrorVerificacion('')
    }
    window.addEventListener('auth:expirada', alExpirar)
    return () => window.removeEventListener('auth:expirada', alExpirar)
  }, [])

  // Nunca damos por válida una sesión restaurada solo por el usuario guardado localmente.
  useEffect(() => {
    if (!token) {
      setEstadoSesion('lista')
      setErrorVerificacion('')
      return undefined
    }

    let vigente = true
    setEstadoSesion('verificando')
    obtenerPerfil()
      .then(({ usuario }) => {
        if (!vigente) return
        if (!usuario?.rol) throw new Error('La respuesta del perfil no incluye un usuario válido.')
        setSesion((actual) => {
          if (actual.token !== token) return actual
          const actualizada = { ...actual, usuario }
          guardarSesion(actualizada)
          return actualizada
        })
        setErrorVerificacion('')
        setEstadoSesion('lista')
      })
      .catch((error) => {
        if (!vigente || error.response?.status === 401) return
        setErrorVerificacion('No se pudo verificar tu sesión. Revisa tu conexión e inténtalo de nuevo.')
        setEstadoSesion('error')
      })

    return () => { vigente = false }
  }, [token, intentoVerificacion])

  const value = useMemo(
    () => ({
      ...sesion,
      autenticado: !!sesion.token,
      cargandoSesion: estadoSesion === 'verificando',
      errorVerificacion,
      login,
      registro,
      logout,
      reintentarVerificacion,
    }),
    [sesion, estadoSesion, errorVerificacion, login, registro, logout, reintentarVerificacion],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
