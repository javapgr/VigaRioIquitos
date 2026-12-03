import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Alert, Button, Card, Field } from '../../components'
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

  if (autenticado) return <Navigate to={rutaInicial(usuario.rol)} replace />

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validar = () => {
    const e = {}
    if (!EMAIL_OK.test(form.email)) e.email = 'Escribe un correo válido.'
    if (form.password.length < 8) e.password = 'La contraseña tiene al menos 8 caracteres.'
    return e
  }

  const enviar = async (ev) => {
    ev.preventDefault()
    setErrorServidor('')
    const e = validar()
    setErrores(e)
    if (Object.keys(e).length) return

    setCargando(true)
    try {
      const u = await login(form)
      navigate(destinoSeguro(u.rol, location.state?.desde?.pathname), { replace: true })
    } catch (err) {
      setErrorServidor(err.mensaje ?? 'No se pudo iniciar sesión.')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="titular mb-6 text-4xl md:text-5xl">Ingresar</h1>
      <Card>
        <form onSubmit={enviar} noValidate className="grid gap-4">
          {errorServidor && <Alert type="error">{errorServidor}</Alert>}
          <Field
            label="Correo"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={cambiar}
            error={errores.email}
          />
          <Field
            label="Contraseña"
            name="password"
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={cambiar}
            error={errores.password}
          />
          <Button type="submit" disabled={cargando}>
            {cargando ? 'Ingresando…' : 'Ingresar'}
          </Button>
        </form>
        <p className="mt-4 font-bold">
          ¿Eres vecino y aún no tienes cuenta?{' '}
          <Link to="/registro" className="underline decoration-[3px]">
            Regístrate
          </Link>
        </p>
      </Card>
    </div>
  )
}
