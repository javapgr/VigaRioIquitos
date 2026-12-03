export default function Card({ title, children, className = '' }) {
  return (
    <section className={`overflow-hidden rounded-3xl border border-selva/10 bg-papel shadow-duro-sm ${className}`}>
      {title && (
        <h2 className="border-b border-selva/10 bg-agua-fuerte px-5 py-4 text-lg font-semibold">{title}</h2>
      )}
      <div className="p-5 md:p-6">{children}</div>
    </section>
  )
}
