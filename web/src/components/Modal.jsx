import { useEffect } from 'react'

export default function Modal({ open, title, onClose, children, footer }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-selva/70 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="entra w-full max-w-md border-[3px] border-selva bg-papel shadow-duro"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-[3px] border-selva bg-cota px-5 py-3">
          <h2 className="titular text-xl">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="h-9 w-9 cursor-pointer border-[3px] border-selva bg-white text-xl font-black leading-none hover:bg-roja hover:text-white"
          >
            ×
          </button>
        </div>
        <div className="px-5 py-5">{children}</div>
        {footer && (
          <div className="flex justify-end gap-3 border-t-[3px] border-selva px-5 py-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
