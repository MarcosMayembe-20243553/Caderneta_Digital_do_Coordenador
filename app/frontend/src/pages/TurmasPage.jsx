import { listarTurmas } from '../api/turmas.js'
import { Alerta } from '../components/ui/Alerta.jsx'
import { Carregando } from '../components/ui/Carregando.jsx'
import { Pagina } from '../components/ui/Pagina.jsx'
import { Tabela } from '../components/ui/Tabela.jsx'
import { usePedido } from '../hooks/usePedido.js'

const COLUNAS = [
  { chave: 'designacao', titulo: 'Turma' },
  { chave: 'classe', titulo: 'Classe' },
  { chave: 'curso', titulo: 'Curso' },
  { chave: 'turno', titulo: 'Turno' },
  { chave: 'ano_lectivo', titulo: 'Ano lectivo' },
]

export function TurmasPage() {
  const { dados, erro, aCarregar, repetir } = usePedido(listarTurmas)

  return (
    <Pagina titulo="Turmas">
      {aCarregar && <Carregando />}
      {erro && <Alerta aoRepetir={repetir}>{erro}</Alerta>}
      {dados && (
        <Tabela colunas={COLUNAS} linhas={dados.turmas} chaveLinha="id_turma" vazio="Ainda não há turmas registadas." />
      )}
    </Pagina>
  )
}
