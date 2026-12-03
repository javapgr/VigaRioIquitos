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
    `block border-[3px] border-selva px-3 py-1.5 font-extrabold ${
      isActive ? 'bg-selva text-cota' : 'bg-white hover:bg-cota'
    }`

  return (
    <div className="flex min-h-screen flex-col pl-[34px]">
      <div className="regla" aria-hidden="true" />

      <header className="border-b-[3px] border-selva bg-papel">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-8">
          <div className="flex items-baseline gap-3">
            <span className="titular text-2xl md:text-3xl">VigíaRío</span>
            <span className="border-2 border-selva bg-cota px-2 text-sm font-extrabold">{title}</span>
          </div>

          <button
            className="cursor-pointer border-[3px] border-selva bg-white px-3 py-1 font-extrabold md:hidden"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label="Menú"
          >
            {open ? 'Cerrar' : 'Menú'}
          </button>

          <nav className="hidden gap-2 md:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end className={linkClass}>
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {autenticado && (
          <div className="hidden items-center justify-end gap-3 border-t-[3px] border-selva bg-agua-fuerte px-8 py-1.5 md:flex">
            <span className="font-bold">
              {usuario.nombre} · {usuario.rol}
            </span>
            <Button variant="plain" className="!px-3 !py-0.5" onClick={salir}>
              Cerrar sesión
            </Button>
          </div>
        )}

        {open && (
          <nav className="grid gap-2 border-t-[3px] border-selva px-4 py-3 md:hidden">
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

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 md:px-8">
        <Outlet />
      </main>

      <footer className="border-t-[3px] border-selva bg-selva px-4 py-3 text-sm font-bold text-agua md:px-8">
        VigíaRío Iquitos · Ríos Amazonas, Itaya y Nanay
      </footer>
    </div>
  )
}
