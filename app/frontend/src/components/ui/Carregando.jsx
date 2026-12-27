export function Carregando({ texto = 'A carregar…' }) {
  return (
    <p className="carregando" role="status">
      {texto}
    </p>
  )
}
