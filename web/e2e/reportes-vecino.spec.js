import { expect, test } from '@playwright/test'
import { apiUrl, identificadorUnico, iniciarSesion, registrarVecino, tokenDeSesion } from './helpers.js'

test('el vecino valida, crea y consulta un reporte persistido con su historial', async ({ page, request }) => {
  const identificador = identificadorUnico()
  const email = `vecino-${identificador}@example.com`
  const password = `E2e-${identificador}-pwd`
  const descripcion = `E2E vecino ${identificador}: agua acumulada junto a la vivienda.`

  await page.goto('/registro')
  await page.getByLabel('Nombre completo').fill('Vecino E2E')
  await page.getByLabel('Correo').fill(email)
  await page.getByLabel('Contraseña', { exact: true }).fill(password)
  await page.getByLabel('Repite la contraseña').fill(password)
  await page.getByRole('button', { name: 'Crear cuenta' }).click()
  await expect(page).toHaveURL(/\/vecino\/reportes$/)

  await page.goto('/vecino/reportes/nuevo')
  const sector = page.getByLabel('Sector')
  await expect.poll(() => sector.locator('option').count()).toBeGreaterThan(1)
  await sector.selectOption({ index: 1 })
  await page.getByLabel('Tipo de incidencia').selectOption('inundacion')
  await page.getByLabel('Descripción').fill('corto')
  await page.getByRole('button', { name: 'Enviar reporte' }).click()
  await expect(page.getByRole('alert')).toContainText('Escribe entre 10 y 2000 caracteres.')

  await page.getByLabel('Descripción').fill(descripcion)
  await page.getByRole('button', { name: 'Enviar reporte' }).click()
  const confirmacion = page.getByText(/Reporte #\d+ enviado\./)
  await expect(confirmacion).toBeVisible()
  const coincidencia = (await confirmacion.textContent()).match(/Reporte #(\d+)/)
  expect(coincidencia).not.toBeNull()
  const reporteId = coincidencia[1]

  const token = await tokenDeSesion(page)
  const lecturaApi = await request.get(`${apiUrl}/reportes/${reporteId}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  expect(lecturaApi.status()).toBe(200)
  expect((await lecturaApi.json()).reporte.descripcion).toBe(descripcion)

  await page.goto('/vecino/reportes')
  const enlace = page.getByRole('link', { name: `Ver reporte ${reporteId}` })
  await expect(enlace).toBeVisible()
  await enlace.click()
  await expect(page.getByText(descripcion, { exact: true })).toBeVisible()
  await expect(page.getByText('Aún no hay atenciones registradas para este reporte.')).toBeVisible()
  const otroVecino = await registrarVecino(request)
  const ajeno = await request.get(`${apiUrl}/reportes/${reporteId}/atenciones`, {
    headers: { Authorization: `Bearer ${otroVecino.token}` },
  })
  expect(ajeno.status()).toBe(403)

  const brigada = await page.context().browser().newPage({ baseURL: new URL(page.url()).origin, viewport: page.viewportSize() })
  try {
    await iniciarSesion(brigada, 'brigadista01@vigiar.io')
    const reporte = brigada.getByRole('link', { name: `Ver reporte ${reporteId}` })
    await expect(reporte).toBeVisible()
    await reporte.click()
    await brigada.getByLabel('Comentario de atención (opcional)').fill('Inspección E2E iniciada')
    await brigada.getByRole('button', { name: 'Iniciar atención' }).click()
    await expect(brigada.getByText('Pendiente → En atención')).toBeVisible()
    await brigada.getByRole('button', { name: 'Marcar como atendido' }).click()
    await expect(brigada.getByText('En atención → Atendido')).toBeVisible()
  } finally {
    await brigada.close()
  }

  await page.reload()
  await expect(page.getByText('Inspección E2E iniciada')).toBeVisible()
  await expect(page.getByText('En atención → Atendido')).toBeVisible()

})
