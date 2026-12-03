const STORAGE_PREFIX = 'vigiario_reportes_vecino_demo'

const REPORTES_INICIALES = [
  {
    id: 'VR-0182',
    tipo: 'Inundación de vivienda',
    sector: 'Belén · Pueblo Libre',
    descripcion: 'El agua está entrando por la parte posterior de la vivienda.',
    estado: 'en_atencion',
    creadoEn: '2026-12-03T09:15:00-05:00',
  },
  {
    id: 'VR-0169',
    tipo: 'Solicitud de agua potable',
    sector: 'Punchana · Masusa',
    descripcion: 'Somos tres familias y nos estamos quedando sin agua segura.',
    estado: 'pendiente',
    creadoEn: '2026-12-02T16:40:00-05:00',
  },
  {
    id: 'VR-0141',
    tipo: 'Vía inundada',
    sector: 'San Juan · Santo Tomás',
    descripcion: 'La calle principal está cubierta y dificulta el paso de los vecinos.',
    estado: 'atendido',
    creadoEn: '2026-11-30T11:20:00-05:00',
  },
]

function obtenerClaveCuenta(usuario) {
  const id = usuario?.id ?? usuario?._id ?? usuario?.idUsuario ?? usuario?.userId ?? usuario?.user_id ?? usuario?.sub
  return id == null ? null : `${STORAGE_PREFIX}:${encodeURIComponent(String(id))}`
}

export function listarReportesVecino(usuario) {
  const clave = obtenerClaveCuenta(usuario)
  if (!clave) return []

  try {
    const guardados = localStorage.getItem(clave)
    if (guardados) {
      const reportes = JSON.parse(guardados)
      return Array.isArray(reportes) ? reportes : []
    }
    localStorage.setItem(clave, JSON.stringify(REPORTES_INICIALES))
  } catch {
    return REPORTES_INICIALES
  }
  return REPORTES_INICIALES
}

export function crearReporteVecino(usuario, datos) {
  const clave = obtenerClaveCuenta(usuario)
  const reportes = listarReportesVecino(usuario)
  const nuevo = {
    ...datos,
    id: `VR-${String(Date.now()).slice(-5)}`,
    estado: 'pendiente',
    creadoEn: new Date().toISOString(),
  }

  if (clave) {
    try {
      localStorage.setItem(clave, JSON.stringify([nuevo, ...reportes]))
    } catch {
      // La vista conserva el reporte actual aunque el navegador no permita guardarlo.
    }
  }

  return nuevo
}
