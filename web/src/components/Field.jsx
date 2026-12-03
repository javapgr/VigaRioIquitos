const base =
  'w-full rounded-lg border border-selva/20 bg-agua/70 px-3 py-2.5 text-sm font-medium placeholder:font-normal placeholder:text-selva/45 ' +
  'focus-visible:border-cota focus-visible:bg-papel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cota/25 disabled:opacity-50'

/**
 * Campo de formulario con etiqueta y mensaje de error.
 * as: 'input' | 'select' | 'textarea'
 */
export default function Field({ label, id, error, as = 'input', className = '', children, ...props }) {
  const Tag = as
  const fieldId = id ?? props.name
  return (
    <div className={className}>
        <label htmlFor={fieldId} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <Tag
        id={fieldId}
        aria-invalid={!!error}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={`${base} ${error ? 'border-roja bg-roja/5' : ''} ${as === 'textarea' ? 'min-h-28' : ''}`}
        {...props}
      >
        {children}
      </Tag>
      {error && (
        <p id={`${fieldId}-error`} role="alert" className="mt-1 text-sm font-medium text-roja">
          {error}
        </p>
      )}
    </div>
  )
}
