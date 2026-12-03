import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Alert, Button, Card, Field } from '../../components'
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

  if (autenticado) return <Navigate to={rutaInicial(usuario.rol)} replace />

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validar = () => {
    const e = {}
    if (form.nombre.trim().length < 2) e.nombre = 'Escribe tu nombre (mínimo 2 letras).'
    if (!EMAIL_OK.test(form.email)) e.email = 'Escribe un correo válido.'
    if (form.password.length < 8) e.password = 'La contraseña tiene al menos 8 caracteres.'
    if (form.confirmar !== form.password) e.confirmar = 'Las contraseñas no coinciden.'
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
      const u = await registro({ nombre: form.nombre.trim(), email: form.email, password: form.password })
      navigate(rutaInicial(u.rol), { replace: true })
    } catch (err) {
      setErrorServidor(err.mensaje ?? 'No se pudo crear la cuenta.')
      // Errores de validación del servidor (422) por campo
      const delServidor = {}
      for (const d of err.detalles ?? []) {
        const campo = d.path?.[0]
        if (campo && !delServidor[campo]) delServidor[campo] = d.message
      }
      setErrores(delServidor)
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="titular mb-6 text-4xl md:text-5xl">Crear cuenta</h1>
      <Card>
        <form onSubmit={enviar} noValidate className="grid gap-4">
          {errorServidor && <Alert type="error">{errorServidor}</Alert>}
          <Field label="Nombre completo" name="nombre" autoComplete="name" value={form.nombre} onChange={cambiar} error={errores.nombre} />
          <Field label="Correo" name="email" type="email" autoComplete="email" value={form.email} onChange={cambiar} error={errores.email} />
          <Field label="Contraseña" name="password" type="password" autoComplete="new-password" value={form.password} onChange={cambiar} error={errores.password} />
          <Field label="Repite la contraseña" name="confirmar" type="password" autoComplete="new-password" value={form.confirmar} onChange={cambiar} error={errores.confirmar} />
          <Button type="submit" disabled={cargando}>
            {cargando ? 'Creando cuenta…' : 'Crear cuenta'}
          </Button>
        </form>
        <p className="mt-4 font-bold">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="underline decoration-[3px]">
            Ingresar
          </Link>
        </p>
      </Card>
    </div>
  )
}
