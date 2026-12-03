export default function Placeholder({ title, task }) {
  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-selva/10 bg-papel p-7 shadow-duro-sm md:p-10">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-cota">Próximamente</p>
      <h1 className="titular mt-2 text-3xl md:text-5xl">{title}</h1>
      <p className="mt-4 max-w-xl leading-relaxed text-selva/75">Esta pantalla se construye en {task}.</p>
    </div>
  )
}
