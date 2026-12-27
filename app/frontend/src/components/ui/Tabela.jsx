// colunas: [{ chave: 'designacao', titulo: 'Turma' }]
// Opcional em cada coluna: mostrar(linha), para formatar o valor ou colocar botões
export function Tabela({ colunas, linhas, chaveLinha, vazio = 'Ainda não há registos.' }) {
  if (linhas.length === 0) return <p className="vazio">{vazio}</p>

  return (
    <div className="tabela-contentor">
      <table>
        <thead>
          <tr>
            {colunas.map((coluna) => (
              <th key={coluna.chave} scope="col">{coluna.titulo}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.map((linha) => (
            <tr key={linha[chaveLinha]}>
              {colunas.map((coluna) => (
                <td key={coluna.chave}>{coluna.mostrar ? coluna.mostrar(linha) : linha[coluna.chave]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
