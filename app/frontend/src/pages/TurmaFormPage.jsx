import { useCallback } from 'react'
import { useNavigate, useParams } from 'react-router'
import { guardarTurma, listarCatalogo, obterTurma } from '../api/turmas.js'
import { Alerta } from '../components/ui/Alerta.jsx'
import { Button } from '../components/ui/Button.jsx'
import { Campo } from '../components/ui/Campo.jsx'
import { Estado } from '../components/ui/Estado.jsx'
import { Pagina } from '../components/ui/Pagina.jsx'
import { Seleccao } from '../components/ui/Seleccao.jsx'
import { usePedido } from '../hooks/usePedido.js'
import { useSubmissao } from '../hooks/useSubmissao.js'

const opcoes = (itens, chave) => itens.map((i) => ({ valor: i[chave], texto: i.designacao }))

export function TurmaFormPage() {
  const { id } = useParams()
  const navegar = useNavigate()
  const { erro, aEnviar, submeter } = useSubmissao()

  const pedido = usePedido(
    useCallback(
      async (o) => {
        const [turnos, cursos, classes, actual] = await Promise.all([
          listarCatalogo('turnos', o),
          listarCatalogo('cursos', o),
          listarCatalogo('classes', o),
          id ? obterTurma(id, o) : null,
        ])
        return { turnos: turnos.itens, cursos: cursos.itens, classes: classes.itens, turma: actual?.turma }
      },
      [id],
    ),
  )

  function enviar(evento) {
    evento.preventDefault()
    const dados = Object.fromEntries(new FormData(evento.target))
    submeter(async () => {
      const { turma } = await guardarTurma(id, dados)
      navegar(`/turmas/${turma.id_turma}`)
    })
  }

  return (
    <Pagina titulo={id ? 'Editar turma' : 'Nova turma'}>
      <Estado pedido={pedido}>
        {({ turnos, cursos, classes, turma }) => (
          <form className="formulario" onSubmit={enviar}>
            {erro && <Alerta>{erro}</Alerta>}
            <Campo rotulo="Designação" name="designacao" maxLength={60} required defaultValue={turma?.designacao} />
            <Campo rotulo="Ano lectivo" name="anoLectivo" placeholder="2026/2027" pattern="\d{4}/\d{4}" title="Formato 2026/2027" required defaultValue={turma?.ano_lectivo} />
            <Seleccao rotulo="Classe" name="idClasse" required opcoes={opcoes(classes, 'id_classe')} defaultValue={turma?.id_classe} />
            <Seleccao rotulo="Curso" name="idCurso" required opcoes={opcoes(cursos, 'id_curso')} defaultValue={turma?.id_curso} />
            <Seleccao rotulo="Turno" name="idTurno" required opcoes={opcoes(turnos, 'id_turno')} defaultValue={turma?.id_turno} />
            <Button type="submit" aCarregar={aEnviar}>Guardar</Button>
          </form>
        )}
      </Estado>
    </Pagina>
  )
}
