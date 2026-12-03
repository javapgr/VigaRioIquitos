// Datos simulados temporales. Se eliminan al conectar la API real (FE-05).
export const mockAlertas = Array.from({ length: 23 }, (_, i) => ({
  id: i + 1,
  sector: ['Belén', 'Punchana', 'San Juan', 'Iquitos'][i % 4] + ` - Sector ${i + 1}`,
  rio: ['Amazonas', 'Itaya', 'Nanay'][i % 3],
  color: ['roja', 'naranja', 'amarilla'][i % 3],
}))
