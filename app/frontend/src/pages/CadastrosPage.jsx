import { useCallback } from 'react'
import { criarNoCatalogo, listarCatalogo } from '../api/turmas.js'
import { Alerta } from '../components/ui/Alerta.jsx'
import { Button } from '../components/ui/Button.jsx'
import { Campo } from '../components/ui/Campo.jsx'
import { Estado } from '../components/ui/Estado.jsx'
import { Pagina } from '../components/ui/Pagina.jsx'
import { usePedido } from '../hooks/usePedido.js'
import { useSubmissao } from '../hooks/useSubmissao.js'

export function CadastrosPage() {
  return (
    <Pagina titulo="Turnos, cursos e classes" descricao="Opções disponíveis ao registar uma turma.">
      <Cadastro recurso="classes" titulo="Classes" />
      <Cadastro recurso="cursos" titulo="Cursos" />
      <Cadastro recurso="turnos" titulo="Turnos" />
    </Pagina>
  )
}

function Cadastro({ recurso, titulo }) {
  const pedido = usePedido(useCallback((o) => listarCatalogo(recurso, o), [recurso]))
  const { erro, aEnviar, submeter } = useSubmissao()

  function enviar(evento) {
    evento.preventDefault()
    const formulario = evento.target
    submeter(async () => {
      await criarNoCatalogo(recurso, new FormData(formulario).get('designacao'))
      formulario.reset()
      await pedido.actualizar()
    })
  }

  return (
    <section className="seccao">
      <h2>{titulo}</h2>
      <Estado pedido={pedido}>
        {({ itens }) => <p>{itens.map((i) => i.designacao).join(', ') || 'Ainda não há registos.'}</p>}
      </Estado>
      <form className="formulario" onSubmit={enviar}>
        {erro && <Alerta>{erro}</Alerta>}
        <Campo rotulo={`Adicionar em ${titulo.toLowerCase()}`} name="designacao" maxLength={60} required />
        <Button type="submit" aCarregar={aEnviar}>Adicionar</Button>
      </form>
    </section>
  )
}
