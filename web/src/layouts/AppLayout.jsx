import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import Button from '../components/Button'

export default function AppLayout({ title, links }) {
  const [open, setOpen] = useState(false)
  const { autenticado, usuario, logout } = useAuth()
  const navigate = useNavigate()

  const salir = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const linkClass = ({ isActive }) =>
    `block rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
      isActive ? 'bg-cota text-[#17231b] shadow-duro-sm' : 'text-selva/70 hover:bg-agua-fuerte hover:text-selva'
    }`

  return (
    <div className="flex min-h-screen flex-col pl-[5px]">
      <div className="regla" aria-hidden="true" />

      <header className="sticky top-0 z-30 border-b border-selva/10 bg-papel/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-8">
          <div className="flex items-baseline gap-3">
            <span className="titular text-2xl text-selva drop-shadow-sm md:text-3xl">VigíaRío</span>
            <span className="rounded-md border border-[#ffd5b4] bg-cota px-2.5 py-0.5 text-sm font-extrabold text-[#25243a] shadow-duro-sm">{title}</span>
          </div>

          <button
            className="cursor-pointer rounded-xl border border-selva/15 bg-white px-3.5 py-2 text-sm font-semibold shadow-duro-sm md:hidden"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label="Menú"
          >
            {open ? 'Cerrar' : 'Menú'}
          </button>

          <nav className="hidden gap-1 md:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end className={linkClass}>
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {autenticado && (
          <div className="hidden items-center justify-end gap-3 border-t border-selva/10 bg-agua px-8 py-2 md:flex">
            <span className="font-bold">
              {usuario.nombre} · {usuario.rol}
            </span>
            <Button variant="plain" className="!px-3 !py-0.5" onClick={salir}>
              Cerrar sesión
            </Button>
          </div>
        )}

        {open && (
          <nav className="grid gap-2 border-t border-selva/10 bg-white px-4 py-3 md:hidden">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end className={linkClass} onClick={() => setOpen(false)}>
                {l.label}
              </NavLink>
            ))}
            {autenticado && (
              <Button variant="plain" onClick={salir}>
                Cerrar sesión ({usuario.nombre})
              </Button>
            )}
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 md:px-8 md:py-10">
        <Outlet />
      </main>

      <footer className="border-t border-selva/10 bg-papel px-4 py-4 text-xs font-medium text-selva/60 md:px-8">
        VigíaRío Iquitos · Ríos Amazonas, Itaya y Nanay
      </footer>
    </div>
  )
}
