export function Pagina({ titulo, descricao, children }) {
  return (
    <>
      <header className="pagina-cabecalho">
        <h1>{titulo}</h1>
        {descricao && <p>{descricao}</p>}
      </header>
      {children}
    </>
  )
}
