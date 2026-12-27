import { useState } from 'react'
import {
  activarUtilizador,
  aprovarPedido,
  desactivarUtilizador,
  listarPedidosPendentes,
  listarUtilizadores,
  rejeitarPedido,
} from '../api/utilizadores.js'
import { Alerta } from '../components/ui/Alerta.jsx'
import { Button } from '../components/ui/Button.jsx'
import { Carregando } from '../components/ui/Carregando.jsx'
import { Pagina } from '../components/ui/Pagina.jsx'
import { Tabela } from '../components/ui/Tabela.jsx'
import { usePedido } from '../hooks/usePedido.js'
import { FormDireccao } from './FormDireccao.jsx'

const formatarData = (valor) => new Date(valor).toLocaleDateString('pt-PT')

const COLUNAS_PESSOA = [
  { chave: 'nome', titulo: 'Nome' },
  { chave: 'email', titulo: 'Email' },
  { chave: 'contacto', titulo: 'Contacto' },
]

export function UtilizadoresPage() {
  const pedidos = usePedido(listarPedidosPendentes)
  const utilizadores = usePedido(listarUtilizadores)
  const [aviso, setAviso] = useState(null) // { tipo, texto }
  const [emCurso, setEmCurso] = useState(false)
  const [mostrarFormulario, setMostrarFormulario] = useState(false)

  // Só pode existir uma conta da Direcção (mesmo que esteja inactiva)
  const semDireccao = utilizadores.dados?.utilizadores.every((u) => u.perfil !== 'DIRECCAO')

  async function direccaoCriada(mensagem) {
    setMostrarFormulario(false)
    setAviso({ tipo: 'sucesso', texto: mensagem })
    await utilizadores.actualizar()
  }

  async function executar(operacao, pessoa, confirmacao) {
    if (confirmacao && !window.confirm(confirmacao)) return

    setAviso(null)
    setEmCurso(true)
    try {
      const { mensagem } = await operacao(pessoa.id_utilizador)
      setAviso({ tipo: 'sucesso', texto: mensagem })
    } catch (erro) {
      setAviso({ tipo: 'erro', texto: erro.message })
    }
    // Mesmo após um erro, volta a pedir os dados: podem ter mudado no servidor
    await Promise.all([pedidos.actualizar(), utilizadores.actualizar()])
    setEmCurso(false)
  }

  const colunasPedidos = [
    ...COLUNAS_PESSOA,
    { chave: 'data_criacao', titulo: 'Pedido em', mostrar: (p) => formatarData(p.data_criacao) },
    {
      chave: 'accoes',
      titulo: 'Acções',
      mostrar: (p) => (
        <div className="accoes">
          <Button disabled={emCurso} onClick={() => executar(aprovarPedido, p)}>
            Aprovar
          </Button>
          <Button
            variante="secundario"
            disabled={emCurso}
            onClick={() =>
              executar(rejeitarPedido, p, `Rejeitar o pedido de ${p.nome}? O pedido será removido.`)
            }
          >
            Rejeitar
          </Button>
        </div>
      ),
    },
  ]

  const colunasUtilizadores = [
    ...COLUNAS_PESSOA,
    { chave: 'perfil', titulo: 'Perfil' },
    { chave: 'estado', titulo: 'Estado' },
    {
      chave: 'accoes',
      titulo: 'Acções',
      mostrar: (u) => {
        // O backend não permite alterar contas de Coordenador; as pendentes tratam-se acima
        if (u.perfil === 'COORDENADOR') return null
        if (u.estado === 'ACTIVO') {
          return (
            <Button
              variante="secundario"
              disabled={emCurso}
              onClick={() => executar(desactivarUtilizador, u, `Desactivar a conta de ${u.nome}?`)}
            >
              Desactivar
            </Button>
          )
        }
        if (u.estado === 'INACTIVO') {
          return (
            <Button disabled={emCurso} onClick={() => executar(activarUtilizador, u)}>
              Reactivar
            </Button>
          )
        }
        return null
      },
    },
  ]

  return (
    <Pagina titulo="Utilizadores" descricao="Pedidos de registo e contas da instituição.">
      {aviso && <Alerta tipo={aviso.tipo}>{aviso.texto}</Alerta>}

      {semDireccao && (
        <section className="seccao">
          <Button variante="secundario" onClick={() => setMostrarFormulario((v) => !v)}>
            {mostrarFormulario ? 'Cancelar' : 'Criar conta da Direcção'}
          </Button>
          {mostrarFormulario && <FormDireccao aoCriar={direccaoCriada} />}
        </section>
      )}

      <Seccao
        titulo="Pedidos pendentes"
        pedido={pedidos}
        colunas={colunasPedidos}
        linhas={pedidos.dados?.pedidos}
        vazio="Não há pedidos por analisar."
      />
      <Seccao
        titulo="Utilizadores registados"
        pedido={utilizadores}
        colunas={colunasUtilizadores}
        linhas={utilizadores.dados?.utilizadores}
        vazio="Ainda não há utilizadores."
      />
    </Pagina>
  )
}

function Seccao({ titulo, pedido, colunas, linhas, vazio }) {
  return (
    <section className="seccao">
      <h2>{titulo}</h2>
      {pedido.aCarregar && <Carregando />}
      {pedido.erro && <Alerta aoRepetir={pedido.repetir}>{pedido.erro}</Alerta>}
      {linhas && <Tabela colunas={colunas} linhas={linhas} chaveLinha="id_utilizador" vazio={vazio} />}
    </section>
  )
}
