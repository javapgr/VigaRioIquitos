import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Alert, Button, Field } from '../../components'
import AuthPanel from '../../components/AuthPanel'
import useAuth from '../../hooks/useAuth'
import { rutaInicial } from '../../routes/rutasPorRol'

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Registro() {
  const { registro, autenticado, usuario } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ nombre: '', email: '', password: '', confirmar: '' })
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState('')
  const [cargando, setCargando] = useState(false)

  if (autenticado && usuario?.rol) return <Navigate to={rutaInicial(usuario.rol)} replace />

  const cambiar = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  const validar = () => {
    const nuevosErrores = {}
    if (form.nombre.trim().length < 2) nuevosErrores.nombre = 'Escribe tu nombre (mínimo 2 letras).'
    if (!EMAIL_OK.test(form.email)) nuevosErrores.email = 'Escribe un correo válido.'
    if (form.password.length < 8) nuevosErrores.password = 'La contraseña debe tener al menos 8 caracteres.'
    if (form.confirmar !== form.password) nuevosErrores.confirmar = 'Las contraseñas no coinciden.'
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
      const cuenta = await registro({ nombre: form.nombre.trim(), email: form.email, password: form.password })
      navigate(rutaInicial(cuenta.rol), { replace: true })
    } catch (error) {
      setErrorServidor(error.mensaje ?? 'No se pudo crear la cuenta.')
      const erroresServidor = {}
      for (const detalle of error.detalles ?? []) {
        const campo = detalle.path?.[0]
        if (campo && !erroresServidor[campo]) erroresServidor[campo] = detalle.message
      }
      setErrores(erroresServidor)
    } finally {
      setCargando(false)
    }
  }

  return (
    <AuthPanel
      eyebrow="VigíaRío · Iquitos"
      title="Crear cuenta"
      description="Regístrate para enviar y seguir reportes de tu zona."
    >
      <form onSubmit={enviar} noValidate className="grid gap-4">
        {errorServidor && <Alert type="error">{errorServidor}</Alert>}
        <Field label="Nombre completo" name="nombre" autoComplete="name" value={form.nombre} onChange={cambiar} error={errores.nombre} />
        <Field label="Correo" name="email" type="email" autoComplete="email" value={form.email} onChange={cambiar} error={errores.email} />
        <Field label="Contraseña" name="password" type="password" autoComplete="new-password" value={form.password} onChange={cambiar} error={errores.password} />
        <Field label="Repite la contraseña" name="confirmar" type="password" autoComplete="new-password" value={form.confirmar} onChange={cambiar} error={errores.confirmar} />
        <Button type="submit" disabled={cargando} className="mt-1 flex w-full justify-center">
          {cargando ? 'Creando cuenta…' : 'Crear cuenta'}
        </Button>
      </form>
      <p className="mt-5 text-sm font-semibold text-selva/70">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className="font-bold text-cota underline underline-offset-4">Ingresar</Link>
      </p>
    </AuthPanel>
  )
}
