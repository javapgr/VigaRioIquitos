import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Card, Field } from '../../components'
import { crearReporteVecino } from '../../services/reportesVecino'
import useAuth from '../../hooks/useAuth'

const TIPOS = [
  'Inundación de vivienda',
  'Vía inundada',
  'Vivienda afectada',
  'Solicitud de agua potable',
  'Solicitud de víveres',
  'Evacuación',
  'Otro',
]

const SECTORES = ['Belén', 'Punchana', 'San Juan', 'Iquitos']

export default function NuevoReporte() {
  const { usuario } = useAuth()
  const [formulario, setFormulario] = useState({ tipo: '', sector: '', detalleSector: '', descripcion: '' })
  const [reporteCreado, setReporteCreado] = useState(null)
  const [errorGuardado, setErrorGuardado] = useState('')
  const [errorDescripcion, setErrorDescripcion] = useState('')
  const descripcionNormalizada = formulario.descripcion.normalize('NFC').trim().replace(/\s+/g, ' ')

  const cambiar = (event) => {
    setFormulario((actual) => ({ ...actual, [event.target.name]: event.target.value }))
    setReporteCreado(null)
    setErrorGuardado('')
    if (event.target.name === 'descripcion') setErrorDescripcion('')
  }

  const enviar = (event) => {
    event.preventDefault()
    if (descripcionNormalizada.length < 10 || descripcionNormalizada.length > 500) {
      setErrorDescripcion('Escribe entre 10 y 500 caracteres útiles para el reporte.')
      return
    }

    const sector = formulario.detalleSector.trim()
      ? `${formulario.sector} · ${formulario.detalleSector.trim()}`
      : formulario.sector
    const resultado = crearReporteVecino(usuario, {
      tipo: formulario.tipo,
      sector,
      descripcion: descripcionNormalizada,
    })
    if (!resultado.ok) {
      setReporteCreado(null)
      setErrorGuardado(resultado.error)
      return
    }

    setErrorGuardado('')
    setReporteCreado(resultado.reporte)
    setFormulario({ tipo: '', sector: '', detalleSector: '', descripcion: '' })
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="border-b-[3px] border-selva pb-5">
        <p className="font-extrabold uppercase tracking-[0.15em]">Voz del barrio</p>
        <h1 className="titular mt-2 text-4xl md:text-5xl">Nuevo reporte</h1>
        <p className="mt-3 max-w-2xl font-semibold">
          Cuéntanos qué está pasando en tu zona. Esta demostración guarda el reporte en este navegador para que puedas revisar la interfaz.
        </p>
      </header>

      {reporteCreado && (
        <Alert type="ok">
          Reporte {reporteCreado.id} guardado en esta vista de demostración. Puedes revisar su estado en{' '}
          <Link to="/vecino/reportes" className="underline underline-offset-4">Mis reportes</Link>.
        </Alert>
      )}

      {errorGuardado && <Alert type="error">{errorGuardado}</Alert>}

      <Alert type="aviso">
        Este formulario es una demostración: el reporte se guarda en este navegador y no notifica a la brigada.
      </Alert>

      <Card title="Cuéntanos lo que ocurre" className="!shadow-duro-sm">
        <form onSubmit={enviar} className="grid gap-5">
          <p className="text-sm font-bold">Los campos marcados son necesarios para enviar el reporte.</p>

          <Field as="select" label="Tipo de incidencia" name="tipo" value={formulario.tipo} onChange={cambiar} required>
            <option value="">Selecciona una opción</option>
            {TIPOS.map((tipo) => <option key={tipo} value={tipo}>{tipo}</option>)}
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field as="select" label="Distrito" name="sector" value={formulario.sector} onChange={cambiar} required>
              <option value="">Selecciona un distrito</option>
              {SECTORES.map((sector) => <option key={sector} value={sector}>{sector}</option>)}
            </Field>
            <Field
              label="Barrio o referencia"
              name="detalleSector"
              value={formulario.detalleSector}
              onChange={cambiar}
              placeholder="Ej. cerca del mercado"
              maxLength={80}
            />
          </div>

          <Field
            as="textarea"
            label="Descripción"
            name="descripcion"
            value={formulario.descripcion}
            onChange={cambiar}
            placeholder="Describe la situación y cómo afecta a tu zona. No incluyas datos personales."
            maxLength={500}
            required
            error={errorDescripcion}
          />
          <p className="-mt-4 text-right text-sm font-bold">{descripcionNormalizada.length}/500 caracteres útiles</p>

          <div className="flex flex-col gap-3 border-t-2 border-selva pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-semibold">Si hay peligro inmediato, busca un lugar seguro y avisa a emergencias.</p>
            <Button type="submit" className="w-full sm:w-auto">Enviar reporte</Button>
          </div>
        </form>
      </Card>

      <p className="text-sm font-bold">¿Ya enviaste uno? <Link to="/vecino/reportes" className="underline underline-offset-4">Consulta el estado de tus reportes</Link>.</p>
    </div>
  )
}
