export default function AuthPanel({ eyebrow, title, description, children }) {
  return (
    <section className="mx-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-selva/10 bg-papel shadow-duro">
      <div className="grid md:grid-cols-2">
        <div className="p-6 sm:p-8 md:p-10">
          <header>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-cota">{eyebrow}</p>
            <h1 className="titular text-4xl md:text-5xl">{title}</h1>
            <p className="mt-3 max-w-md leading-relaxed text-selva/65">{description}</p>
          </header>
          <div className="mt-8">{children}</div>
        </div>

        <aside className="flex min-h-[420px] flex-col justify-between bg-agua-fuerte p-6 text-selva sm:p-8 md:min-h-full md:p-10">
          <div className="relative h-56 overflow-hidden rounded-2xl border border-selva/10 bg-[#292f4a] md:h-64">
            <svg aria-hidden="true" viewBox="0 0 600 360" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
              <rect width="600" height="360" fill="#292f4a" />
              <path d="M0 196 116 92l76 72 109-112 103 126 73-74 123 101v155H0Z" fill="#475172" />
              <path d="m0 230 116-88 89 76 89-97 96 94 94-77 116 77v145H0Z" fill="#626b91" />
              <path d="M0 283c97-42 172-12 251-53 81-42 120-32 183-14 66 19 110 4 166-19v163H0Z" fill="#3d496a" />
              <path d="M191 360c42-72 46-97 96-132 48-33 62-48 80-86 18 54 8 79-35 116-38 33-45 57-48 102Z" fill="#aeb6d0" />
              <path d="M0 324c60-16 109-20 160 0l26 36H0Zm421-13c66-13 118-8 179 8v41H399Z" fill="#f5ad78" />
            </svg>
            <div className="absolute left-4 top-4 rounded-lg bg-[#f5ad78] px-3 py-1.5 text-xs font-bold text-[#25243a]">Iquitos · Loreto</div>
          </div>

          <div className="pt-7">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f5ad78]">Ríos que nos unen</p>
            <h2 className="titular mt-3 text-3xl leading-tight">Cuidemos juntos nuestro barrio.</h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-selva/70">
              Consulta avisos y comparte información para que tu comunidad esté mejor preparada.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {['Amazonas', 'Itaya', 'Nanay'].map((rio) => (
                <span key={rio} className="rounded-full border border-selva/15 bg-[#292f4a] px-3 py-1.5 text-xs font-semibold">{rio}</span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
}
