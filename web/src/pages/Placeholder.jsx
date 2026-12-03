export default function Placeholder({ title, task }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="mt-2 text-sm text-slate-500">Pantalla pendiente ({task}).</p>
    </div>
  )
}
