import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { listarAlunos } from '../api/alunos.js'
import { Button } from '../components/ui/Button.jsx'
import { Campo } from '../components/ui/Campo.jsx'
import { Estado } from '../components/ui/Estado.jsx'
import { Pagina } from '../components/ui/Pagina.jsx'
import { usePedido } from '../hooks/usePedido.js'
import { TabelaAlunos } from './TabelaAlunos.jsx'

export function AlunosPage() {
  const [q, setQ] = useState('')
  const pedido = usePedido(useCallback((o) => listarAlunos({ q }, o), [q]))

  function pesquisar(evento) {
    evento.preventDefault()
    setQ(new FormData(evento.target).get('q').trim())
  }

  return (
    <Pagina titulo="Alunos">
      <p className="ligacoes"><Link to="/alunos/novo">Registar aluno</Link></p>
      <form className="formulario pesquisa" onSubmit={pesquisar} role="search">
        <Campo rotulo="Nome ou número de processo" name="q" type="search" />
        <Button type="submit">Pesquisar</Button>
      </form>
      <Estado pedido={pedido}>
        {({ alunos }) => <TabelaAlunos alunos={alunos} vazio="Nenhum aluno encontrado." />}
      </Estado>
    </Pagina>
  )
}
