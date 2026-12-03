const VARIANTS = {
  primary: 'border-transparent bg-gradient-to-r from-cota to-[#bdd887] text-[#17231b] hover:brightness-105',
  danger: 'border-transparent bg-[#d92f2f] text-white hover:bg-[#c62828]',
  plain: 'border-selva/15 bg-agua text-selva hover:bg-agua-fuerte',
}

export default function Button({ variant = 'primary', className = '', ...props }) {
  return (
    <button
      className={`cursor-pointer rounded-lg border px-4 py-2.5 text-sm font-semibold shadow-duro-sm
        transition-colors hover:shadow-duro
        disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none
        ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}
