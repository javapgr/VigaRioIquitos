const base =
  'w-full border-[3px] border-selva bg-white px-3 py-2 font-bold placeholder:font-medium placeholder:text-selva/50 ' +
  'focus-visible:bg-cota/20 disabled:opacity-50'

/**
 * Campo de formulario con etiqueta y mensaje de error.
 * as: 'input' | 'select' | 'textarea'
 */
export default function Field({ label, id, error, as = 'input', className = '', children, ...props }) {
  const Tag = as
  const fieldId = id ?? props.name
  return (
    <div className={className}>
      <label htmlFor={fieldId} className="mb-1 block font-extrabold">
        {label}
      </label>
      <Tag
        id={fieldId}
        aria-invalid={!!error}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={`${base} ${error ? 'border-roja bg-roja/10' : ''} ${as === 'textarea' ? 'min-h-28' : ''}`}
        {...props}
      >
        {children}
      </Tag>
      {error && (
        <p id={`${fieldId}-error`} role="alert" className="mt-1 text-sm font-extrabold text-roja">
          {error}
        </p>
      )}
    </div>
  )
}
