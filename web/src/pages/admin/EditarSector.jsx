import { useRef, useState } from 'react'
import { Alert, Button, Field, Modal } from '../../components'
import { actualizarSector } from '../../services/sectores'

const campos = [
  { name: 'nombre', label: 'Nombre del sector', maxLength: 120 },
  { name: 'distrito', label: 'Distrito', maxLength: 100 },
  { name: 'provincia', label: 'Provincia', maxLength: 100 },
  { name: 'rio', label: 'Río', maxLength: 80 },
  { name: 'cota', label: 'Cota (m)', min: -9999.99, max: 9999.99, decimales: 2 },
  { name: 'latitud', label: 'Latitud', min: -90, max: 90, decimales: 7 },
  { name: 'longitud', label: 'Longitud', min: -180, max: 180, decimales: 7 },
]

function validarCambios(form, inicial) {
  const cambios = {}
  const errores = {}
  for (const campo of campos) {
    const { name, label, maxLength, min, max, decimales } = campo
    const texto = form[name].trim()
    if (texto === inicial[name]) continue

    if (maxLength) {
      if (texto.length < 2 || texto.length > maxLength) {
        errores[name] = `Escribe entre 2 y ${maxLength} caracteres.`
      } else {
        cambios[name] = texto
      }
      continue
    }

    const valor = Number(texto)
    if (!texto || !Number.isFinite(valor) || valor < min || valor > max || Number(valor.toFixed(decimales)) !== valor) {
      errores[name] = `${label} debe estar entre ${min} y ${max}, con hasta ${decimales} decimales.`
    } else if (!inicial[name] || valor !== Number(inicial[name])) {
      cambios[name] = valor
    }
  }
  return { cambios, errores }
}

export default function EditarSector({ sector, onClose, onSave }) {
  const [inicial] = useState(() => Object.fromEntries(campos.map(({ name }) => [name, String(sector[name] ?? '')])))
  const [form, setForm] = useState(inicial)
  const [errores, setErrores] = useState({})
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)
  const envio = useRef(false)

  function cambiar(event) {
    const { name, value } = event.target
    setForm((actual) => ({ ...actual, [name]: value }))
    setErrores((actual) => ({ ...actual, [name]: undefined }))
    setError('')
  }

  async function guardar(event) {
    event.preventDefault()
    if (envio.current) return
    const resultado = validarCambios(form, inicial)
    setErrores(resultado.errores)
    setError('')
    if (Object.keys(resultado.errores).length) return
    if (!Object.keys(resultado.cambios).length) {
      setError('No hay cambios para guardar.')
      return
    }
    envio.current = true
    setGuardando(true)
    try {
      const actualizado = await actualizarSector(sector.id, resultado.cambios)
      onSave(actualizado)
    } catch (fallo) {
      setError(fallo.mensaje ?? 'No se pudo guardar el sector.')
    } finally {
      envio.current = false
      setGuardando(false)
    }
  }

  function cerrar() {
    if (!envio.current) onClose()
  }

  return (
    <Modal open title="Editar sector" onClose={cerrar}>
      <form onSubmit={guardar} noValidate className="grid max-h-[65dvh] gap-4 overflow-y-auto p-1 sm:grid-cols-2">
        {error && <div className="sm:col-span-2"><Alert type="error">{error}</Alert></div>}
        {campos.map(({ name, label, maxLength }) => (
          <Field key={name} id={`editar-sector-${name}`} name={name} label={label}
            value={form[name]} onChange={cambiar} disabled={guardando} maxLength={maxLength}
            inputMode={maxLength ? undefined : 'decimal'} error={errores[name]} />
        ))}
        <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
          <Button variant="plain" onClick={cerrar} disabled={guardando}>Cancelar</Button>
          <Button type="submit" disabled={guardando}>{guardando ? 'Guardando cambios…' : 'Guardar cambios'}</Button>
        </div>
      </form>
    </Modal>
  )
}
