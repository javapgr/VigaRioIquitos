import { randomUUID } from 'node:crypto'
import { env } from 'node:process'

export const apiUrl = '/api'
export const seededPassword = env.E2E_SEED_PASSWORD ?? 'password'

export function identificadorUnico() {
  return randomUUID()
}

export async function registrarVecino(request) {
  const identificador = identificadorUnico()
  const email = `e2e-${identificador}@example.com`
  const password = `E2e-${identificador}-pwd`
  const response = await request.post(`${apiUrl}/auth/registro`, {
    data: { nombre: 'Vecino E2E', email, password },
  })

  if (response.status() !== 201) {
    throw new Error(`No se pudo crear el vecino de prueba: HTTP ${response.status()}`)
  }

  const { token } = await response.json()
  return { email, password, token }
}

export async function obtenerSectorActivo(request, token) {
  const response = await request.get(`${apiUrl}/sectores`, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!response.ok()) {
    throw new Error(`No se pudieron consultar sectores: HTTP ${response.status()}`)
  }

  const { sectores } = await response.json()
  const sector = sectores.find((item) => Number(item.activo) === 1)
  if (!sector) throw new Error('No hay sectores activos para las pruebas.')
  return sector
}

export async function iniciarSesion(page, email, password = seededPassword) {
  await page.goto('/login')
  await page.getByLabel('Correo').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Ingresar' }).click()
}

export async function tokenDeSesion(page) {
  const sesion = await page.evaluate(() => localStorage.getItem('vigiario_sesion'))
  if (!sesion) throw new Error('No se encontró la sesión autenticada en el navegador.')
  return JSON.parse(sesion).token
}
