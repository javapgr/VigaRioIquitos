import { expect, test } from '@playwright/test'
import { apiUrl, iniciarSesion, registrarVecino, seededPassword } from './helpers.js'

test('el administrador ve estadísticas de la API y puede filtrar por río', async ({ page }) => {
  await page.route('**/api/estadisticas**', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 300))
    await route.continue()
  })
  const respuestaInicial = page.waitForResponse((response) =>
    response.url().includes('/api/estadisticas') && response.request().method() === 'GET',
  )

  await iniciarSesion(page, 'admin01@vigiar.io', seededPassword)
  await expect(page.getByText('Cargando estadísticas…')).toBeVisible()
  const response = await respuestaInicial
  expect(response.status()).toBe(200)
  const { estadisticas } = await response.json()
  expect(estadisticas.reportesPorEstado).toBeInstanceOf(Array)
  expect(estadisticas.reportesPorTipoEstado).toBeInstanceOf(Array)
  expect(estadisticas.promedioAtencionPorTipo).toBeInstanceOf(Array)
  await expect(page.getByRole('heading', { name: 'Estadísticas administrativas' })).toBeVisible()
  await expect(page.getByText('Alertas activas por color')).toBeVisible()
  await expect(page.getByText('Resumen por sector')).toBeVisible()
  await expect(page.getByText('Niveles diarios')).toBeVisible()

  const porRio = Object.groupBy(estadisticas.lecturasRecientes, (lectura) => lectura.rio)
  expect(Object.keys(porRio).length).toBeGreaterThan(0)
  for (const [rio, lecturas] of Object.entries(porRio)) {
    const grafico = page.getByRole('figure', { name: `Serie hidrológica del río ${rio}` })
    await expect(grafico.locator('.recharts-line-dot')).toHaveCount(lecturas.length)
    expect(lecturas.length).toBeLessThanOrEqual(15)
  }

  const barras = page.getByRole('figure', { name: 'Barras de reportes por tipo y estado' })
  await expect(barras.locator('.recharts-bar')).toHaveCount(3)
  const tipos = { inundacion: 'Inundación', desborde: 'Desborde', residuos: 'Residuos', otro: 'Otro' }
  const estados = { pendiente: 'Pendiente', en_atencion: 'En atención', atendido: 'Atendido' }
  const tablaReportes = page.getByRole('heading', { name: 'Reportes por tipo y estado' }).locator('..').getByRole('table')
  for (const { tipo, estado, total } of estadisticas.reportesPorTipoEstado) {
    const fila = tablaReportes.getByRole('row').filter({ has: page.getByRole('cell', { name: tipos[tipo], exact: true }) })
      .filter({ has: page.getByRole('cell', { name: estados[estado], exact: true }) })
    await expect(fila.getByRole('cell').last()).toHaveText(String(total))
  }

  const cardResumen = page.getByRole('heading', { name: 'Resumen por sector' }).locator('..')
  const filas = cardResumen.locator('tbody tr')
  const nombresOrdenados = (sentido) => [...estadisticas.resumen].sort((a, b) =>
    sentido * (a.reportes_pendientes - b.reportes_pendientes) || a.sector_id - b.sector_id,
  ).map((fila) => fila.sector)
  await expect(filas.locator('td:first-child')).toHaveText(nombresOrdenados(-1))
  await cardResumen.getByLabel('Ordenar por reportes pendientes').selectOption('asc')
  await expect(filas.locator('td:first-child')).toHaveText(nombresOrdenados(1))

  const respuestaFiltrada = page.waitForResponse((filtered) =>
    filtered.url().includes('/api/estadisticas') &&
    filtered.url().includes('rio=Amazonas') &&
    filtered.request().method() === 'GET',
  )
  await page.getByLabel('Río del resumen y lecturas').selectOption('Amazonas')
  const filteredResponse = await respuestaFiltrada
  expect(filteredResponse.status()).toBe(200)
  const filtradas = (await filteredResponse.json()).estadisticas
  expect(filtradas.resumen.every((sector) => sector.rio === 'Amazonas')).toBe(true)
  await expect(page.getByRole('figure', { name: /Serie hidrológica/ })).toHaveCount(1)
  await expect(page.getByRole('figure', { name: 'Serie hidrológica del río Amazonas' })).toBeVisible()
})

test('los no administradores no pueden abrir vistas ni consultar estadísticas', async ({ page, request }) => {
  const vecino = await registrarVecino(request)
  await iniciarSesion(page, vecino.email, vecino.password)
  await expect(page).toHaveURL(/\/vecino\/reportes$/)

  const respuestaDenegada = await request.get(`${apiUrl}/estadisticas`, {
    headers: { Authorization: `Bearer ${vecino.token}` },
  })
  expect(respuestaDenegada.status()).toBe(403)

  await page.goto('/admin')
  await expect(page).toHaveURL(/\/sin-permiso$/)
  await page.goto('/brigadista/reportes')
  await expect(page).toHaveURL(/\/sin-permiso$/)
})

test('los errores al cargar estadísticas informan y permiten reintentar', async ({ page }) => {
  let intentos = 0
  await page.route('**/api/estadisticas**', async (route) => {
    intentos += 1
    await route.abort()
  })
  await iniciarSesion(page, 'admin01@vigiar.io', seededPassword)
  await expect(page.getByText('No se pudo conectar con el servidor. Revisa tu conexión.')).toBeVisible()
  const reintentos = page.getByRole('button', { name: 'Reintentar estadísticas' })
  await expect(reintentos).toBeVisible()
  const intentosAntesDelReintento = intentos
  await reintentos.click()
  await expect.poll(() => intentos).toBeGreaterThan(intentosAntesDelReintento)
})
