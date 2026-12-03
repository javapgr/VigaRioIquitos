import { useCallback, useEffect, useState } from 'react'
import { Alert, Button, Card, Field } from '../../components'
import { crearLectura, listarLecturas } from '../../services/lecturas'
import { listarSectores } from '../../services/sectores'
import { formatearFechaApi } from '../../services/fecha'

const activa = (valor) => valor === true || Number(valor) === 1

export default function NuevaLectura() {
  const [sectores, setSectores] = useState([])
  const [lecturas, setLecturas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [guardada, setGuardada] = useState(null)
  const [formulario, setFormulario] = useState({ sectorId: '', nivel: '', fuente: '' })

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      const [sectoresApi, lecturasApi] = await Promise.all([listarSectores(), listarLecturas()])
      setSectores(sectoresApi.filter((sector) => activa(sector.activo)))
      setLecturas(lecturasApi)
    } catch (err) {
      setError(err.mensaje ?? 'No se pudo conectar con el servicio de lecturas.')
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => { cargar() }, [cargar])

  const cambiar = (event) => {
    setFormulario((actual) => ({ ...actual, [event.target.name]: event.target.value }))
    setGuardada(null)
  }

  const enviar = async (event) => {
    event.preventDefault()
    const sector = sectores.find((item) => String(item.id) === formulario.sectorId)
    if (!sector) {
      setError('Selecciona un sector activo.')
      return
    }

    setGuardando(true)
    setError('')
    setGuardada(null)
    try {
      const resultado = await crearLectura({
        rio: sector.rio,
        sectorId: Number(sector.id),
        nivel: Number(formulario.nivel),
        medidoEn: new Date().toISOString(),
        fuente: formulario.fuente.trim() || 'manual',
      })
      setGuardada(resultado)
      setFormulario({ sectorId: '', nivel: '', fuente: '' })
      await cargar()
    } catch (err) {
      setError(err.mensaje ?? 'No se pudo guardar la lectura.')
    } finally {
      setGuardando(false)
    }
  }

  const sectorSeleccionado = sectores.find((sector) => String(sector.id) === formulario.sectorId)

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <header className="border-b border-selva/15 pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-cota">Monitoreo limnimétrico</p>
        <h1 className="titular mt-2 text-4xl md:text-5xl">Nueva lectura</h1>
        <p className="mt-3 max-w-2xl text-selva/70">Registra el nivel observado en una estación; la API actualizará las alertas del sector.</p>
      </header>

      {error && <Alert type="error">{error}</Alert>}
      {guardada && (
        <Alert type="ok">
          Lectura registrada para el río {guardada.rio} ({Number(guardada.nivel).toFixed(2)} m).
          {guardada.alertas?.length > 0 && ` Se generaron ${guardada.alertas.length} alertas.`}
        </Alert>
      )}

      <Card title="Datos de la medición">
        <form onSubmit={enviar} className="grid gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field as="select" label="Sector" name="sectorId" value={formulario.sectorId} onChange={cambiar} required disabled={cargando || !sectores.length}>
              <option value="">{cargando ? 'Cargando sectores…' : 'Selecciona un sector'}</option>
              {sectores.map((sector) => (
                <option key={sector.id} value={sector.id}>{sector.nombre} · {sector.rio}</option>
              ))}
            </Field>
            <Field label="Nivel observado (m)" name="nivel" type="number" inputMode="decimal" min="0" max="150" step="0.01" value={formulario.nivel} onChange={cambiar} placeholder="Ej. 116.42" required />
          </div>
          {sectorSeleccionado && (
            <p className="-mt-3 text-sm text-selva/65">Cota del sector: {Number(sectorSeleccionado.cota).toFixed(2)} m</p>
          )}
          <Field label="Fuente de la lectura" name="fuente" value={formulario.fuente} onChange={cambiar} placeholder="Manual" maxLength={80} />
          <Button type="submit" disabled={guardando || cargando || !sectores.length} className="w-full sm:w-auto sm:justify-self-end">
            {guardando ? 'Enviando a la API…' : 'Guardar lectura'}
          </Button>
        </form>
        {error && <Button variant="plain" className="mt-4" onClick={cargar}>Reintentar conexión</Button>}
      </Card>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-cota">Datos del servidor</p>
            <h2 className="titular mt-1 text-2xl">Lecturas recientes</h2>
          </div>
          <span className="text-sm font-semibold text-selva/65">{lecturas.length} registros</span>
        </div>
        {cargando ? (
          <Card><p className="text-center text-selva/70">Cargando historial…</p></Card>
        ) : lecturas.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {lecturas.slice(0, 6).map((lectura) => (
              <Card key={lectura.id} className="!shadow-duro-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-cota">{lectura.sector || 'Río'} · {lectura.rio}</p>
                    <p className="titular mt-2 text-3xl">{Number(lectura.nivel).toFixed(2)} <span className="text-lg">m</span></p>
                  </div>
                  <span className="rounded-lg border border-selva/10 bg-agua px-2.5 py-1 text-xs font-semibold">#{lectura.id}</span>
                </div>
                <p className="mt-3 text-sm text-selva/70">{formatearFechaApi(lectura.medido_en, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                <p className="mt-1 text-xs text-selva/55">Fuente: {lectura.fuente || 'manual'}</p>
              </Card>
            ))}
          </div>
        ) : (
          <Card><p className="text-center text-selva/70">Todavía no hay lecturas registradas.</p></Card>
        )}
      </section>
    </div>
  )
}
