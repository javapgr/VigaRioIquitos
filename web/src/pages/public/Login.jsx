import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Alert, Button, Field } from '../../components'
import AuthPanel from '../../components/AuthPanel'
import useAuth from '../../hooks/useAuth'
import { destinoSeguro, rutaInicial } from '../../routes/rutasPorRol'

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Login() {
  const { login, autenticado, usuario } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState({ email: '', password: '' })
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState('')
  const [cargando, setCargando] = useState(false)

  if (autenticado && usuario?.rol) return <Navigate to={rutaInicial(usuario.rol)} replace />

  const cambiar = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  const validar = () => {
    const nuevosErrores = {}
    if (!EMAIL_OK.test(form.email)) nuevosErrores.email = 'Escribe un correo válido.'
    if (form.password.length < 8) nuevosErrores.password = 'La contraseña debe tener al menos 8 caracteres.'
    return nuevosErrores
  }

  const enviar = async (event) => {
    event.preventDefault()
    setErrorServidor('')
    const nuevosErrores = validar()
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length) return

    setCargando(true)
    try {
      const cuenta = await login(form)
      navigate(destinoSeguro(cuenta.rol, location.state?.desde?.pathname), { replace: true })
    } catch (error) {
      setErrorServidor(error.mensaje ?? 'No se pudo iniciar sesión.')
    } finally {
      setCargando(false)
    }
  }

  return (
    <AuthPanel
      eyebrow="Bienvenido a VigíaRío"
      title="Ingresar"
      description="Entra para consultar avisos y seguir los reportes de tu zona."
    >
      <form onSubmit={enviar} noValidate className="grid gap-4">
        {errorServidor && <Alert type="error">{errorServidor}</Alert>}
        <Field label="Correo" name="email" type="email" autoComplete="email" value={form.email} onChange={cambiar} error={errores.email} />
        <Field label="Contraseña" name="password" type="password" autoComplete="current-password" value={form.password} onChange={cambiar} error={errores.password} />
        <Button type="submit" disabled={cargando} className="mt-1 flex w-full justify-center">
          {cargando ? 'Ingresando…' : 'Ingresar'}
        </Button>
      </form>
      <p className="mt-5 text-sm font-semibold text-selva/70">
        ¿Eres vecino y aún no tienes cuenta?{' '}
        <Link to="/registro" className="font-bold text-cota underline underline-offset-4">Regístrate</Link>
      </p>
    </AuthPanel>
  )
}
