import { expect, test } from '@playwright/test'
import { apiUrl, identificadorUnico, iniciarSesion, tokenDeSesion } from './helpers.js'

test('una lectura de brigada persiste y genera una alerta para el administrador', async ({ page, request }) => {
  await iniciarSesion(page, 'brigadista01@vigiar.io')
  await expect(page).toHaveURL(/\/brigadista\/reportes$/)
  const token = await tokenDeSesion(page)
  await page.goto('/brigadista/lecturas/nueva')
  const sector = page.getByLabel('Sector', { exact: true })
  await expect.poll(() => sector.locator('option').count()).toBeGreaterThan(1)
  await sector.selectOption({ index: 1 })
  const sectorId = await sector.inputValue()
  const fuente = `E2E lectura ${identificadorUnico()}`
  const cota = (await page.getByText(/Cota del sector:/).textContent()).match(/[0-9]+\.[0-9]+/)[0]
  await page.getByLabel('Nivel observado (m)').fill((Number(cota) - 0.75).toFixed(2))
  await page.getByLabel('Fuente de la lectura').fill(fuente)
  const respuesta = page.waitForResponse((response) => response.url().endsWith('/api/lecturas') && response.request().method() === 'POST')
  await page.getByRole('button', { name: 'Guardar lectura' }).click()
  const creada = await respuesta
  expect(creada.status()).toBe(201)
  const { resultado } = await creada.json()
  expect(resultado.alertas[0].color).toBe('amarilla')

  const historia = await request.get(`${apiUrl}/lecturas?sectorId=${sectorId}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  expect((await historia.json()).lecturas).toEqual(expect.arrayContaining([
    expect.objectContaining({ id: resultado.lecturaId, fuente }),
  ]))

  const admin = await page.context().browser().newPage({ baseURL: new URL(page.url()).origin, viewport: page.viewportSize() })
  try {
    const consulta = admin.waitForResponse((response) => response.url().includes('/api/alertas') && response.status() === 200)
    await iniciarSesion(admin, 'admin01@vigiar.io')
    expect((await (await consulta).json()).alertas).toEqual(expect.arrayContaining([
      expect.objectContaining({ lectura_id: resultado.lecturaId, color: 'amarilla' }),
    ]))
    await expect(admin.getByRole('heading', { name: 'Resumen general' })).toBeVisible()
  } finally {
    await admin.close()
  }
})
