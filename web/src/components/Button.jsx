const VARIANTS = {
  primary: 'bg-cota',
  danger: 'bg-roja text-white',
  plain: 'bg-white',
}

export default function Button({ variant = 'primary', className = '', ...props }) {
  return (
    <button
      className={`cursor-pointer border-[3px] border-selva px-4 py-2 font-extrabold shadow-duro-sm
        transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-duro
        active:translate-x-0.5 active:translate-y-0.5 active:shadow-none
        disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:translate-x-0 disabled:hover:translate-y-0
        ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}
