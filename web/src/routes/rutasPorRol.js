// A dónde lleva cada rol después de iniciar sesión
export function rutaInicial(rol) {
  switch (rol) {
    case 'admin':
    case 'pm_qa':
      return '/admin'
    case 'brigadista':
      return '/brigadista/reportes'
    case 'vecino':
    default:
      return '/vecino/reportes'
  }
}

const PREFIJO_POR_ROL = {
  vecino: '/vecino',
  brigadista: '/brigadista',
  admin: '/admin',
  pm_qa: '/admin',
}

// Devuelve la ruta pedida solo si ese rol puede entrar; si no, su pantalla inicial
export function destinoSeguro(rol, desde) {
  const prefijo = PREFIJO_POR_ROL[rol]
  if (desde && prefijo && desde.startsWith(prefijo)) return desde
  return rutaInicial(rol)
}
