export function Button({ variante = 'primario', aCarregar = false, disabled, children, ...props }) {
  return (
    <button
      type="button"
      className={`botao botao--${variante}`}
      disabled={disabled || aCarregar}
      {...props}
    >
      {aCarregar ? 'A processar…' : children}
    </button>
  )
}
