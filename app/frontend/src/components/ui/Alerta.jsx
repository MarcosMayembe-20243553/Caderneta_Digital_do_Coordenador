import { Button } from './Button.jsx'

export function Alerta({ tipo = 'erro', aoRepetir, children }) {
  return (
    <div className={`alerta alerta--${tipo}`} role={tipo === 'erro' ? 'alert' : 'status'}>
      <span>{children}</span>
      {aoRepetir && (
        <Button variante="secundario" onClick={aoRepetir}>
          Tentar novamente
        </Button>
      )}
    </div>
  )
}
