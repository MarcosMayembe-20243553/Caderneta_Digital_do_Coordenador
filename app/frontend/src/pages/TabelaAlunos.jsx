import { Link } from 'react-router'
import { Tabela } from '../components/ui/Tabela.jsx'

const COLUNAS = [
  { chave: 'numero_processo', titulo: 'N.º de processo' },
  { chave: 'nome', titulo: 'Nome', mostrar: (a) => <Link to={`/alunos/${a.id_aluno}`}>{a.nome}</Link> },
  { chave: 'turma', titulo: 'Turma', mostrar: (a) => (a.turma ? `${a.turma} (${a.ano_lectivo})` : 'Sem turma') },
]

export function TabelaAlunos({ alunos, vazio }) {
  return <Tabela colunas={COLUNAS} linhas={alunos} chaveLinha="id_aluno" vazio={vazio} />
}
