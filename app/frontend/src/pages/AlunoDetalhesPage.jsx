import { useCallback } from 'react'
import { Link, useParams } from 'react-router'
import { obterAluno } from '../api/alunos.js'
import { Estado } from '../components/ui/Estado.jsx'
import { Pagina } from '../components/ui/Pagina.jsx'
import { Tabela } from '../components/ui/Tabela.jsx'
import { usePedido } from '../hooks/usePedido.js'

const ENCARREGADOS = [
  { chave: 'nome', titulo: 'Nome' },
  { chave: 'telefone', titulo: 'Telefone' },
  { chave: 'email', titulo: 'Email' },
]
const HISTORICO = [
  { chave: 'turma', titulo: 'Turma' },
  { chave: 'ano_lectivo', titulo: 'Ano lectivo' },
  { chave: 'data_inicio', titulo: 'Início' },
  { chave: 'data_fim', titulo: 'Fim', mostrar: (h) => h.data_fim || 'Actual' },
]

export function AlunoDetalhesPage() {
  const { id } = useParams()
  const pedido = usePedido(useCallback((o) => obterAluno(id, o), [id]))

  return (
    <Estado pedido={pedido}>
      {({ aluno }) => (
        <Pagina titulo={aluno.nome}>
          <dl>
            <dt>N.º de processo</dt><dd>{aluno.numero_processo}</dd>
            <dt>Data de nascimento</dt><dd>{aluno.data_nascimento.split('-').reverse().join('/')}</dd>
            <dt>Turma</dt>
            <dd>{aluno.id_turma ? <Link to={`/turmas/${aluno.id_turma}`}>{aluno.turma}</Link> : 'Sem turma'}</dd>
          </dl>
          <p><Link to={`/alunos/${id}/editar`}>Editar aluno</Link></p>
          <section className="seccao">
            <h2>Encarregados de educação</h2>
            <Tabela colunas={ENCARREGADOS} linhas={aluno.encarregados} chaveLinha="id_encarregado" vazio="Sem encarregados associados." />
          </section>
          <section className="seccao">
            <h2>Histórico de turmas</h2>
            <Tabela colunas={HISTORICO} linhas={aluno.historico} chaveLinha="id_historico" vazio="Sem histórico." />
          </section>
        </Pagina>
      )}
    </Estado>
  )
}
