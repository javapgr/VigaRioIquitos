export default function Placeholder({ title, task }) {
  return (
    <div className="border-[3px] border-dashed border-selva bg-papel p-10">
      <h1 className="titular text-3xl md:text-5xl">{title}</h1>
      <p className="mt-4 font-bold">Esta pantalla se construye en {task}.</p>
    </div>
  )
}
