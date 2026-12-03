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

  if (autenticado && usuario?.rol) return <Navigate to={rutaInicial(usuario.rol)} replace />

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validar = () => {
    const e = {}
    if (!EMAIL_OK.test(form.email)) e.email = 'Escribe un correo vÃ¡lido.'
    if (form.password.length < 8) e.password = 'La contraseÃ±a tiene al menos 8 caracteres.'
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
      setErrorServidor(err.mensaje ?? 'No se pudo iniciar sesiÃ³n.')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-5">
      <header className="text-center">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-cota">Acceso seguro</p>
        <h1 className="titular text-4xl md:text-5xl">Ingresar</h1>
        <p className="mt-3 text-sm text-selva/70">Entra para consultar y dar seguimiento a tus reportes.</p>
      </header>
      <Card className="shadow-duro">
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
            label="ContraseÃ±a"
            name="password"
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={cambiar}
            error={errores.password}
          />
          <Button type="submit" disabled={cargando} className="mt-1 flex w-full justify-center">
            {cargando ? 'Ingresandoâ€¦' : 'Ingresar'}
          </Button>
        </form>
        <p className="mt-4 font-bold">
          Â¿Eres vecino y aÃºn no tienes cuenta?{' '}
          <Link to="/registro" className="font-extrabold text-cota underline underline-offset-4">
            RegÃ­strate
          </Link>
        </p>
      </Card>
    </div>
  )
}

