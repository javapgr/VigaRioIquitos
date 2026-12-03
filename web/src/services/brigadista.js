const REPORTES_KEY = 'vigiario_reportes_brigadista_demo'
const LECTURAS_KEY = 'vigiario_lecturas_brigadista_demo'

const REPORTES_INICIALES = [
  { id: 'VR-0248', tipo: 'Inundación de vivienda', sector: 'Belén · Pueblo Libre', descripcion: 'El agua está entrando por la parte posterior de tres viviendas.', estado: 'pendiente', creadoEn: '2026-12-03T10:18:00-05:00', acciones: [] },
  { id: 'VR-0247', tipo: 'Vía inundada', sector: 'Punchana · Masusa', descripcion: 'El acceso al pasaje está cubierto de agua y dificulta el tránsito.', estado: 'en_atencion', creadoEn: '2026-12-03T09:42:00-05:00', acciones: [{ id: 'A-247-1', texto: 'Se coordinó visita con la brigada de la zona.', creadoEn: '2026-12-03T10:05:00-05:00', autor: 'Brigada Norte' }] },
  { id: 'VR-0246', tipo: 'Solicitud de víveres', sector: 'San Juan · Santo Tomás', descripcion: 'Una familia solicita alimentos no perecibles y agua.', estado: 'pendiente', creadoEn: '2026-12-03T08:56:00-05:00', acciones: [] },
  { id: 'VR-0245', tipo: 'Solicitud de evacuación', sector: 'Belén · Zona baja', descripcion: 'Una persona adulta mayor requiere apoyo para trasladarse.', estado: 'pendiente', creadoEn: '2026-12-03T08:20:00-05:00', acciones: [] },
  { id: 'VR-0244', tipo: 'Vivienda afectada', sector: 'Iquitos · Bajo Nanay', descripcion: 'Se reportan daños en el piso de una vivienda.', estado: 'atendido', creadoEn: '2026-12-02T16:35:00-05:00', acciones: [{ id: 'A-244-1', texto: 'Se visitó la vivienda y se entregó material de protección.', creadoEn: '2026-12-02T18:00:00-05:00', autor: 'Brigada Centro' }] },
  { id: 'VR-0243', tipo: 'Solicitud de agua potable', sector: 'Punchana · Nuevo Versalles', descripcion: 'El sector necesita agua segura para las familias.', estado: 'en_atencion', creadoEn: '2026-12-02T15:12:00-05:00', acciones: [{ id: 'A-243-1', texto: 'Solicitud derivada al equipo de abastecimiento.', creadoEn: '2026-12-02T16:10:00-05:00', autor: 'Brigada Norte' }] },
  { id: 'VR-0242', tipo: 'Vía inundada', sector: 'Belén · 9 de Octubre', descripcion: 'La calle está anegada luego de la lluvia.', estado: 'atendido', creadoEn: '2026-12-02T12:24:00-05:00', acciones: [{ id: 'A-242-1', texto: 'Se señalizó el tramo y se informó a los vecinos.', creadoEn: '2026-12-02T13:10:00-05:00', autor: 'Brigada Centro' }] },
]

const LECTURAS_INICIALES = [
  { id: 'L-093', rio: 'Amazonas', nivel: 116.42, medidoEn: '2026-12-03T11:30:00-05:00', observacion: 'Estación de referencia' },
  { id: 'L-092', rio: 'Itaya', nivel: 116.08, medidoEn: '2026-12-03T10:50:00-05:00', observacion: 'Lectura de la mañana' },
  { id: 'L-091', rio: 'Nanay', nivel: 114.86, medidoEn: '2026-12-03T10:15:00-05:00', observacion: 'Lectura de la mañana' },
]

function leerLista(clave, inicial) {
  try {
    const guardados = localStorage.getItem(clave)
    if (guardados) return JSON.parse(guardados)
    localStorage.setItem(clave, JSON.stringify(inicial))
  } catch {
    return inicial
  }
  return inicial
}

export function listarReportesBrigadista() {
  return leerLista(REPORTES_KEY, REPORTES_INICIALES)
}

export function obtenerReporteBrigadista(id) {
  return listarReportesBrigadista().find((reporte) => reporte.id === id)
}

export function actualizarReporteBrigadista(id, cambios) {
  const reportes = listarReportesBrigadista()
  const actualizado = reportes.map((reporte) => reporte.id === id ? { ...reporte, ...cambios } : reporte)
  try {
    localStorage.setItem(REPORTES_KEY, JSON.stringify(actualizado))
  } catch {
    // La actualización se refleja en pantalla aunque el almacenamiento local no esté disponible.
  }
  return actualizado.find((reporte) => reporte.id === id)
}

export function listarLecturasBrigadista() {
  return leerLista(LECTURAS_KEY, LECTURAS_INICIALES)
}

export function crearLecturaBrigadista(datos) {
  const lecturas = listarLecturasBrigadista()
  const nueva = { ...datos, id: `L-${String(Date.now()).slice(-5)}` }
  try {
    localStorage.setItem(LECTURAS_KEY, JSON.stringify([nueva, ...lecturas]))
  } catch {
    // La lectura se muestra en esta sesión aunque no pueda guardarse localmente.
  }
  return nueva
}
