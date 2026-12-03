import { useEffect, useState } from 'react'

export default function useConsulta(consultar) {
  const [intento, setIntento] = useState(0)
  const [resultado, setResultado] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    consultar(controller.signal).then(
      (datos) => {
        if (!controller.signal.aborted) setResultado({ consultar, intento, datos })
      },
      (error) => {
        if (!controller.signal.aborted) setResultado({ consultar, intento, error: error.mensaje ?? 'No se pudieron cargar los datos.' })
      },
    )
    return () => controller.abort()
  }, [consultar, intento])

  const actual = resultado?.consultar === consultar && resultado.intento === intento ? resultado : null
  return { datos: actual?.datos, error: actual?.error, cargando: !actual, recargar: () => setIntento((valor) => valor + 1) }
}
