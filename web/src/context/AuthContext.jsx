import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext'
import { borrarSesion, guardarSesion, leerSesion } from '../services/api'
import { iniciarSesion, registrarVecino } from '../services/auth'

export default function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(leerSesion)

  const abrirSesion = useCallback((data) => {
    const nueva = { token: data.token, usuario: data.usuario }
    guardarSesion(nueva)
    setSesion(nueva)
    return data.usuario
  }, [])

  const login = useCallback(async (credenciales) => abrirSesion(await iniciarSesion(credenciales)), [abrirSesion])
  const registro = useCallback(async (datos) => abrirSesion(await registrarVecino(datos)), [abrirSesion])

  const logout = useCallback(() => {
    borrarSesion()
    setSesion({ token: null, usuario: null })
  }, [])

  // El interceptor de Axios avisa cuando recibe un 401
  useEffect(() => {
    const alExpirar = () => setSesion({ token: null, usuario: null })
    window.addEventListener('auth:expirada', alExpirar)
    return () => window.removeEventListener('auth:expirada', alExpirar)
  }, [])

  const value = useMemo(
    () => ({ ...sesion, autenticado: !!sesion.token, login, registro, logout }),
    [sesion, login, registro, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
