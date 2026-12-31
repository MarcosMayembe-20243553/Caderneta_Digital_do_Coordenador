import { useCallback } from 'react'
import { Link, useParams } from 'react-router'
import { listarAlunos } from '../api/alunos.js'
import { obterTurma } from '../api/turmas.js'
import { Estado } from '../components/ui/Estado.jsx'
import { Pagina } from '../components/ui/Pagina.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { usePedido } from '../hooks/usePedido.js'
import { TabelaAlunos } from './TabelaAlunos.jsx'

export function TurmaDetalhesPage() {
  const { id } = useParams()
  const { permissoes } = useAuth()
  const pedido = usePedido(useCallback((o) => obterTurma(id, o), [id]))

  return (
    <Estado pedido={pedido}>
      {({ turma }) => (
        <Pagina titulo={`Turma ${turma.designacao}`}>
          <dl>
            <dt>Classe</dt><dd>{turma.classe}</dd>
            <dt>Curso</dt><dd>{turma.curso}</dd>
            <dt>Turno</dt><dd>{turma.turno}</dd>
            <dt>Ano lectivo</dt><dd>{turma.ano_lectivo}</dd>
          </dl>
          {permissoes.includes('turmas:gerir') && <p><Link to={`/turmas/${id}/editar`}>Editar turma</Link></p>}
          {permissoes.includes('alunos:ver') && <AlunosDaTurma id={id} />}
        </Pagina>
      )}
    </Estado>
  )
}

function AlunosDaTurma({ id }) {
  const pedido = usePedido(useCallback((o) => listarAlunos({ idTurma: id }, o), [id]))

  return (
    <section className="seccao">
      <h2>Alunos</h2>
      <Estado pedido={pedido}>
        {({ alunos }) => <TabelaAlunos alunos={alunos} vazio="Esta turma ainda não tem alunos." />}
      </Estado>
    </section>
  )
}
