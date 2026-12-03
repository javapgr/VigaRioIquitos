import { expect, test } from '@playwright/test'
import { apiUrl, identificadorUnico, iniciarSesion, seededPassword, tokenDeSesion } from './helpers.js'

test('admin edita un sector por PATCH y conserva los campos omitidos', async ({ page, request }) => {
  await iniciarSesion(page, 'admin01@vigiar.io')
  await expect(page).toHaveURL(/\/admin$/)
  const token = await tokenDeSesion(page)
  const headers = { Authorization: `Bearer ${token}` }
  const nombre = `Sector E2E ${identificadorUnico()}`
  const inicial = { nombre, distrito: 'Iquitos', provincia: 'Maynas', rio: 'Amazonas', cota: 120.27, latitud: -3.75, longitud: -73.25 }
  const creado = await request.post(`${apiUrl}/sectores`, { headers, data: inicial })
  expect(creado.status()).toBe(201)
  const { id } = (await creado.json()).sector

  await page.goto('/admin/sectores')
  await page.getByRole('button', { name: `Editar ${nombre}` }).click()
  const dialogo = page.getByRole('dialog', { name: 'Editar sector' })
  for (const [label, value] of [
    ['Nombre del sector', nombre], ['Distrito', 'Iquitos'], ['Provincia', 'Maynas'],
    ['Río', 'Amazonas'], ['Cota (m)', '120.27'], ['Latitud', '-3.7500000'], ['Longitud', '-73.2500000'],
  ]) await expect(dialogo.getByLabel(label, { exact: true })).toHaveValue(value)

  await dialogo.getByRole('button', { name: 'Guardar cambios' }).click()
  await expect(dialogo.getByRole('alert')).toHaveText('No hay cambios para guardar.')
  await dialogo.getByLabel('Cota (m)').fill('120.123')
  await dialogo.getByRole('button', { name: 'Guardar cambios' }).click()
  await expect(dialogo.getByLabel('Cota (m)')).toHaveAttribute('aria-invalid', 'true')
  await dialogo.getByLabel('Cota (m)').fill('121.42')

  await page.route(`**/api/sectores/${id}`, (route) => route.fulfill({ status: 503, json: { mensaje: 'Servicio temporalmente indisponible.' } }), { times: 1 })
  await dialogo.getByRole('button', { name: 'Guardar cambios' }).click()
  await expect(dialogo.getByRole('alert')).toHaveText('Servicio temporalmente indisponible.')
  await expect(dialogo.getByLabel('Cota (m)')).toHaveValue('121.42')

  const respuesta = page.waitForResponse((r) => r.url().endsWith(`/api/sectores/${id}`) && r.request().method() === 'PATCH')
  await dialogo.getByRole('button', { name: 'Guardar cambios' }).click()
  const patch = await respuesta
  expect(patch.status()).toBe(200)
  expect(patch.request().postDataJSON()).toEqual({ cota: 121.42 })
  await expect(page.getByRole('alert')).toHaveText('Sector actualizado.')
  await expect(dialogo).toBeHidden()

  await page.reload()
  const fila = page.getByRole('row', { name: new RegExp(nombre) })
  await expect(fila.getByText('121.42', { exact: true })).toBeVisible()
  await expect(fila.getByText('Activo', { exact: true })).toBeVisible()
  const catalogo = await request.get(`${apiUrl}/sectores`, { headers })
  const guardado = (await catalogo.json()).sectores.find((sector) => sector.id === id)
  expect(guardado).toMatchObject({ ...inicial, cota: '121.42', latitud: '-3.7500000', longitud: '-73.2500000', activo: 1 })

  await fila.getByRole('button', { name: `Editar ${nombre}` }).click()
  await dialogo.getByLabel('Provincia').fill('Loreto')
  await dialogo.getByLabel('Latitud').fill('-3.7100001')
  await dialogo.getByRole('button', { name: 'Guardar cambios' }).click()
  await expect(dialogo).toBeHidden()
  const actualizado = await request.get(`${apiUrl}/sectores`, { headers })
  expect((await actualizado.json()).sectores.find((sector) => sector.id === id)).toMatchObject({
    provincia: 'Loreto', latitud: '-3.7100001', longitud: '-73.2500000', cota: '121.42',
  })
})

test('pm_qa puede consultar sectores, pero no editarlos', async ({ page, request }) => {
  await iniciarSesion(page, 'pmqa01@vigiar.io', seededPassword)
  await expect(page).toHaveURL(/\/admin$/)
  const token = await tokenDeSesion(page)
  await page.goto('/admin/sectores')
  await expect(page.getByRole('row').nth(1)).toBeVisible()
  await expect(page.getByRole('button', { name: /^Editar / })).toHaveCount(0)
  const respuesta = await request.patch(`${apiUrl}/sectores/1`, {
    headers: { Authorization: `Bearer ${token}` }, data: { nombre: 'Cambio no autorizado' },
  })
  expect(respuesta.status()).toBe(403)
})
