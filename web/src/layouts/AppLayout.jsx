import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'

export default function AppLayout({ title, links }) {
  const [open, setOpen] = useState(false)

  const linkClass = ({ isActive }) =>
    `block rounded px-3 py-2 text-sm font-medium ${
      isActive ? 'bg-sky-700 text-white' : 'text-sky-100 hover:bg-sky-600'
    }`

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-sky-800 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <span className="text-lg font-bold">VigíaRío · {title}</span>
          <button
            className="rounded p-2 hover:bg-sky-700 md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Abrir menú"
          >
            ☰
          </button>
          <nav className="hidden gap-1 md:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end className={linkClass}>
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>
        {open && (
          <nav className="space-y-1 px-4 pb-3 md:hidden">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end className={linkClass} onClick={() => setOpen(false)}>
                {l.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 py-3 text-center text-xs text-slate-500">
        VigíaRío Iquitos · Proyecto Integrador Fullstack
      </footer>
    </div>
  )
}
