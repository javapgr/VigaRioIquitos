export default function Card({ title, children, className = '' }) {
  return (
    <section className={`border-[3px] border-selva bg-papel shadow-duro ${className}`}>
      {title && (
        <h2 className="titular border-b-[3px] border-selva bg-cota px-5 py-3 text-xl">{title}</h2>
      )}
      <div className="p-5">{children}</div>
    </section>
  )
}
