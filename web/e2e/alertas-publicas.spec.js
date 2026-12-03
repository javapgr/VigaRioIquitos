import { expect, test } from '@playwright/test'

test('muestra alertas reales y su detalle sin iniciar sesión', async ({ page }) => {
  const consulta = page.waitForResponse((response) =>
    new URL(response.url()).pathname === '/api/alertas/publicas'
  )
  await page.goto('/alertas')

  const response = await consulta
  expect(response.status()).toBe(200)
  expect(response.request().headers().authorization).toBeUndefined()
  const { alertas } = await response.json()
  expect(alertas.length).toBeGreaterThan(0)
  const [alerta] = alertas

  const fila = page.getByRole('row').nth(1)
  await expect(fila).toContainText(alerta.sector)
  await expect(fila).toContainText(alerta.rio)
  await expect(fila).toContainText(new RegExp(alerta.color, 'i'))
  await fila.getByRole('button', { name: 'Ver detalle' }).click()
  const detalle = page.getByRole('dialog', { name: alerta.sector })
  await expect(detalle).toContainText(`Lectura: ${alerta.nivel} m`)
  await expect(detalle).toContainText(new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(alerta.creada_en)))
})
