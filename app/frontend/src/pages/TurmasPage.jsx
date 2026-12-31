import { Link } from 'react-router'
import { listarTurmas } from '../api/turmas.js'
import { Estado } from '../components/ui/Estado.jsx'
import { Pagina } from '../components/ui/Pagina.jsx'
import { Tabela } from '../components/ui/Tabela.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { usePedido } from '../hooks/usePedido.js'

const COLUNAS = [
  { chave: 'designacao', titulo: 'Turma', mostrar: (t) => <Link to={`/turmas/${t.id_turma}`}>{t.designacao}</Link> },
  { chave: 'classe', titulo: 'Classe' },
  { chave: 'curso', titulo: 'Curso' },
  { chave: 'turno', titulo: 'Turno' },
  { chave: 'ano_lectivo', titulo: 'Ano lectivo' },
]

export function TurmasPage() {
  const pedido = usePedido(listarTurmas)
  const gere = useAuth().permissoes.includes('turmas:gerir')

  return (
    <Pagina titulo="Turmas">
      {gere && (
        <p className="ligacoes">
          <Link to="/turmas/nova">Nova turma</Link>
          <Link to="/turmas/cadastros">Turnos, cursos e classes</Link>
        </p>
      )}
      <Estado pedido={pedido}>
        {({ turmas }) => (
          <Tabela colunas={COLUNAS} linhas={turmas} chaveLinha="id_turma" vazio="Ainda não há turmas registadas." />
        )}
      </Estado>
    </Pagina>
  )
}
