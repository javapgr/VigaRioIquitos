const STORAGE_KEY = 'vigiario_reportes_vecino_demo'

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

export function listarReportesVecino() {
  try {
    const guardados = localStorage.getItem(STORAGE_KEY)
    if (guardados) return JSON.parse(guardados)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(REPORTES_INICIALES))
  } catch {
    return REPORTES_INICIALES
  }
  return REPORTES_INICIALES
}

export function crearReporteVecino(datos) {
  const reportes = listarReportesVecino()
  const nuevo = {
    ...datos,
    id: `VR-${String(Date.now()).slice(-5)}`,
    estado: 'pendiente',
    creadoEn: new Date().toISOString(),
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([nuevo, ...reportes]))
  } catch {
    // El reporte se muestra durante esta sesión aunque el navegador no permita guardarlo.
  }

  return nuevo
}
