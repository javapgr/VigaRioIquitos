import { expect, test } from '@playwright/test'
import {
  apiUrl,
  identificadorUnico,
  iniciarSesion,
  obtenerSectorActivo,
  registrarVecino,
  seededPassword,
} from './helpers.js'

test('el brigadista atiende un reporte y el historial refleja ambas transiciones', async ({ page, request }) => {
  const vecino = await registrarVecino(request)
  const sector = await obtenerSectorActivo(request, vecino.token)
  const descripcion = `E2E brigadista ${identificadorUnico()}`
  const creado = await request.post(`${apiUrl}/reportes`, {
    headers: { Authorization: `Bearer ${vecino.token}` },
    data: { sectorId: sector.id, tipo: 'desborde', descripcion: `${descripcion} con agua en la vía pública.` },
  })
  expect(creado.status()).toBe(201)
  const reporteId = (await creado.json()).reporte.id

  await iniciarSesion(page, 'brigadista01@vigiar.io', seededPassword)
  await expect(page).toHaveURL(/\/brigadista\/reportes$/)
  await page.goto(`/brigadista/reportes/${reporteId}`)
  await expect(page.getByText(`${descripcion} con agua en la vía pública.`, { exact: true })).toBeVisible()

  const tokenBrigadista = await page.evaluate(() => JSON.parse(localStorage.getItem('vigiario_sesion')).token)
  const creacionNoPermitida = await request.post(`${apiUrl}/reportes`, {
    headers: { Authorization: `Bearer ${tokenBrigadista}` },
    data: { sectorId: sector.id, tipo: 'inundacion', descripcion: 'El rol brigadista no puede crear reportes.' },
  })
  expect(creacionNoPermitida.status()).toBe(403)

  await page.getByLabel('Comentario de atención (opcional)').fill('Brigada en ruta.')
  await page.getByRole('button', { name: 'Iniciar atención' }).click()
  await expect(page.getByText('Pendiente → En atención')).toBeVisible()
  await expect(page.getByText('Brigada en ruta.', { exact: true })).toBeVisible()

  await page.getByLabel('Comentario de atención (opcional)').fill('Atención culminada.')
  await page.getByRole('button', { name: 'Marcar como atendido' }).click()
  await expect(page.getByText('En atención → Atendido')).toBeVisible()
  await expect(page.getByText('Atención culminada.', { exact: true })).toBeVisible()
  await expect(page.getByText('Atendido', { exact: true })).toBeVisible()

  const historial = await request.get(`${apiUrl}/reportes/${reporteId}/atenciones`, {
    headers: { Authorization: `Bearer ${vecino.token}` },
  })
  expect(historial.status()).toBe(200)
  expect((await historial.json()).atenciones).toHaveLength(2)
})
