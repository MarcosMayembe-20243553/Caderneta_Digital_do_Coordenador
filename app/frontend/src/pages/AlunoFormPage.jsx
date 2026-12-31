import { useCallback } from 'react'
import { useNavigate, useParams } from 'react-router'
import { guardarAluno, obterAluno } from '../api/alunos.js'
import { listarTurmas } from '../api/turmas.js'
import { Alerta } from '../components/ui/Alerta.jsx'
import { Button } from '../components/ui/Button.jsx'
import { Campo } from '../components/ui/Campo.jsx'
import { Estado } from '../components/ui/Estado.jsx'
import { Pagina } from '../components/ui/Pagina.jsx'
import { Seleccao } from '../components/ui/Seleccao.jsx'
import { usePedido } from '../hooks/usePedido.js'
import { useSubmissao } from '../hooks/useSubmissao.js'

const CAMPOS_ENCARREGADO = ['nome', 'telefone', 'email']

export function AlunoFormPage() {
  const { id } = useParams()
  const navegar = useNavigate()
  const { erro, aEnviar, submeter } = useSubmissao()

  const pedido = usePedido(
    useCallback(
      async (o) => {
        const [{ turmas }, actual] = await Promise.all([listarTurmas(o), id ? obterAluno(id, o) : null])
        return { turmas, aluno: actual?.aluno }
      },
      [id],
    ),
  )

  function enviar(evento) {
    evento.preventDefault()
    const form = new FormData(evento.target)
    // Um bloco totalmente vazio significa "sem encarregado"
    const encarregados = [0, 1]
      .map((i) => Object.fromEntries(CAMPOS_ENCARREGADO.map((c) => [c, form.get(`${c}${i}`).trim()])))
      .filter((e) => Object.values(e).some(Boolean))

    submeter(async () => {
      const { aluno } = await guardarAluno(id, {
        numeroProcesso: form.get('numeroProcesso'),
        nome: form.get('nome'),
        dataNascimento: form.get('dataNascimento'),
        idTurma: form.get('idTurma'),
        encarregados,
      })
      navegar(`/alunos/${aluno.id_aluno}`)
    })
  }

  return (
    <Pagina titulo={id ? 'Editar aluno' : 'Registar aluno'}>
      <Estado pedido={pedido}>
        {({ turmas, aluno }) => (
          <form className="formulario" onSubmit={enviar}>
            <Campo rotulo="Número de processo" name="numeroProcesso" maxLength={20} pattern="[A-Za-z0-9\/\-]+" title="Letras, números, / ou -" required defaultValue={aluno?.numero_processo} />
            <Campo rotulo="Nome completo" name="nome" minLength={3} maxLength={120} required defaultValue={aluno?.nome} />
            <Campo rotulo="Data de nascimento" name="dataNascimento" type="date" min="1900-01-01" max={new Date().toISOString().slice(0, 10)} required defaultValue={aluno?.data_nascimento} />
            <Seleccao
              rotulo="Turma"
              name="idTurma"
              vazio="Sem turma"
              opcoes={turmas.map((t) => ({ valor: t.id_turma, texto: `${t.designacao}, ${t.classe}, ${t.ano_lectivo}` }))}
              defaultValue={aluno?.id_turma ?? ''}
            />
            {[0, 1].map((i) => {
              const e = aluno?.encarregados[i]
              return (
                <fieldset key={i}>
                  <legend>Encarregado {i + 1} (opcional)</legend>
                  <Campo rotulo="Nome" name={`nome${i}`} minLength={3} maxLength={120} defaultValue={e?.nome} />
                  <Campo rotulo="Telefone" name={`telefone${i}`} type="tel" maxLength={20} defaultValue={e?.telefone} />
                  <Campo rotulo="Email" name={`email${i}`} type="email" maxLength={120} defaultValue={e?.email ?? ''} />
                </fieldset>
              )
            })}
            {erro && <Alerta>{erro}</Alerta>}
            <Button type="submit" aCarregar={aEnviar}>Guardar</Button>
          </form>
        )}
      </Estado>
    </Pagina>
  )
}
