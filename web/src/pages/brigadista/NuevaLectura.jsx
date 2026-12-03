import { useState } from 'react'
import { Alert, Button, Card, Field } from '../../components'
import { crearLecturaBrigadista, listarLecturasBrigadista } from '../../services/brigadista'

const RIOS = ['Amazonas', 'Itaya', 'Nanay']

const fechaHora = (fecha) => new Intl.DateTimeFormat('es-PE', {
  day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
}).format(new Date(fecha))

export default function NuevaLectura() {
  const [lecturas, setLecturas] = useState(listarLecturasBrigadista)
  const [formulario, setFormulario] = useState({ rio: '', nivel: '', observacion: '' })
  const [guardada, setGuardada] = useState(null)

  const cambiar = (event) => {
    setFormulario((actual) => ({ ...actual, [event.target.name]: event.target.value }))
    setGuardada(null)
  }

  const enviar = (event) => {
    event.preventDefault()
    const lectura = crearLecturaBrigadista({
      rio: formulario.rio,
      nivel: Number(formulario.nivel),
      observacion: formulario.observacion.trim(),
      medidoEn: new Date().toISOString(),
    })
    setLecturas((actuales) => [lectura, ...actuales])
    setGuardada(lectura)
    setFormulario({ rio: '', nivel: '', observacion: '' })
  }

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <header className="border-b border-selva/15 pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-cota">Monitoreo limnimétrico</p>
        <h1 className="titular mt-2 text-4xl md:text-5xl">Nueva lectura</h1>
        <p className="mt-3 max-w-2xl font-semibold">Registra el nivel observado en una estación y deja una nota para el equipo.</p>
      </header>

      {guardada && <Alert type="ok">Lectura del río {guardada.rio} guardada en esta vista de demostración.</Alert>}

      <Card title="Datos de la medición" className="!shadow-duro-sm">
        <form onSubmit={enviar} className="grid gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field as="select" label="Río" name="rio" value={formulario.rio} onChange={cambiar} required>
              <option value="">Selecciona un río</option>
              {RIOS.map((rio) => <option key={rio} value={rio}>{rio}</option>)}
            </Field>
            <Field label="Nivel observado (m)" name="nivel" type="number" inputMode="decimal" min="0" max="150" step="0.01" value={formulario.nivel} onChange={cambiar} placeholder="Ej. 116.42" required />
          </div>
          <Field as="textarea" label="Observación (opcional)" name="observacion" value={formulario.observacion} onChange={cambiar} placeholder="Describe las condiciones de la estación o del río." maxLength={300} />
          <Button type="submit" className="w-full sm:w-auto sm:justify-self-end">Guardar lectura</Button>
        </form>
      </Card>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div><p className="font-extrabold uppercase tracking-[0.15em]">Registro local</p><h2 className="titular mt-1 text-2xl">Lecturas recientes</h2></div>
          <span className="text-sm font-bold">{lecturas.length} registros</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {lecturas.slice(0, 6).map((lectura) => (
            <Card key={lectura.id} className="!shadow-duro-sm">
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-sm font-extrabold uppercase">Río {lectura.rio}</p><p className="titular mt-1 text-3xl">{Number(lectura.nivel).toFixed(2)} <span className="text-lg">m</span></p></div>
                <span className="rounded-lg border border-cota/50 bg-cota px-2.5 py-1 text-xs font-bold text-agua">{lectura.id}</span>
              </div>
              <p className="mt-3 text-sm font-bold">{fechaHora(lectura.medidoEn)}</p>
              {lectura.observacion && <p className="mt-2 text-sm">{lectura.observacion}</p>}
            </Card>
          ))}
        </div>
      </section>
      <p className="text-xs font-semibold">Vista de demostración: las lecturas se guardan en este navegador hasta conectar la API.</p>
    </div>
  )
}
