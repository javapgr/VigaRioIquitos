import { useState } from 'react'
import { Alert, Button, Card, Field, Modal, StatusBadge } from '../../components'

const COLORES = [
  { nombre: 'Concreto', clase: 'bg-agua', uso: 'Fondo de página' },
  { nombre: 'Papel', clase: 'bg-papel', uso: 'Tarjetas y tablas' },
  { nombre: 'Selva', clase: 'bg-selva text-agua', uso: 'Texto y bordes' },
  { nombre: 'Durazno', clase: 'bg-cota text-[#25243a]', uso: 'Acción principal' },
  { nombre: 'Roja', clase: 'bg-roja text-white', uso: 'Alerta roja, errores' },
  { nombre: 'Naranja', clase: 'bg-naranja text-[#25243a]', uso: 'Alerta naranja' },
  { nombre: 'Amarilla', clase: 'bg-amarilla text-agua', uso: 'Alerta amarilla, avisos' },
]

export default function GuiaEstilos() {
  const [open, setOpen] = useState(false)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="titular text-4xl sm:text-5xl md:text-7xl">Guía de estilos</h1>
        <p className="mt-3 max-w-xl text-lg font-bold">
          Colores, tipografía y componentes que usa todo el frontend.
        </p>
      </div>

      <Card title="Colores">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {COLORES.map((c) => (
            <div key={c.nombre} className={`border-[3px] border-selva p-3 ${c.clase}`}>
              <div className="font-extrabold">{c.nombre}</div>
              <div className="text-sm font-bold">{c.uso}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Tipografía">
        <p className="titular text-5xl">Titular expandido</p>
        <p className="mt-3 text-lg font-bold">Texto destacado en negrita.</p>
        <p className="mt-1 max-w-prose">
          Texto normal para descripciones y párrafos. Archivo en peso medio, con líneas de menos de
          80 caracteres para que se lea cómodo en el celular.
        </p>
      </Card>

      <Card title="Botones y estados">
        <div className="flex flex-wrap gap-3">
          <Button>Guardar cambios</Button>
          <Button variant="plain">Cancelar</Button>
          <Button variant="danger">Eliminar</Button>
          <Button disabled>Deshabilitado</Button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <StatusBadge status="pendiente" />
          <StatusBadge status="en_atencion" />
          <StatusBadge status="atendido" />
          <StatusBadge status="roja" />
          <StatusBadge status="naranja" />
          <StatusBadge status="amarilla" />
        </div>
      </Card>

      <Card title="Formularios">
        <form className="grid gap-4 md:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
          <Field label="Correo" name="correo" type="email" placeholder="vecino@correo.com" />
          <Field label="Sector" name="sector" as="select">
            <option>Belén</option>
            <option>Punchana</option>
          </Field>
          <Field
            label="Contraseña"
            name="clave"
            type="password"
            error="Debe tener al menos 8 caracteres."
          />
          <Field label="Descripción" name="descripcion" as="textarea" placeholder="Cuéntanos qué pasa" />
        </form>
      </Card>

      <Card title="Mensajes">
        <div className="grid gap-3">
          <Alert type="ok">Reporte enviado.</Alert>
          <Alert type="aviso">El nivel del río sigue subiendo.</Alert>
          <Alert type="error">No se pudo guardar. Revisa los campos marcados.</Alert>
          <Alert type="info">Los datos se actualizan cada minuto.</Alert>
        </div>
        <div className="mt-4">
          <Button variant="plain" onClick={() => setOpen(true)}>
            Abrir modal de ejemplo
          </Button>
        </div>
      </Card>

      <Modal
        open={open}
        title="Ejemplo de modal"
        onClose={() => setOpen(false)}
        footer={<Button onClick={() => setOpen(false)}>Entendido</Button>}
      >
        <p className="font-bold">Así se ven las ventanas emergentes.</p>
      </Modal>
    </div>
  )
}
