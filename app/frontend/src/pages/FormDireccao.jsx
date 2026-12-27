import { useState } from 'react'
import { criarDireccao } from '../api/utilizadores.js'
import { Alerta } from '../components/ui/Alerta.jsx'
import { Button } from '../components/ui/Button.jsx'
import { Campo } from '../components/ui/Campo.jsx'

export function FormDireccao({ aoCriar }) {
  const [erro, setErro] = useState(null)
  const [aEnviar, setAEnviar] = useState(false)

  async function submeter(evento) {
    evento.preventDefault()
    const dados = Object.fromEntries(new FormData(evento.target))

    if (dados.palavraPasse !== dados.confirmacao) {
      setErro('As palavras-passe não coincidem.')
      return
    }

    setErro(null)
    setAEnviar(true)
    try {
      const { mensagem } = await criarDireccao(dados)
      await aoCriar(mensagem)
    } catch (e) {
      setErro(e.message)
      setAEnviar(false)
    }
  }

  return (
    <form className="formulario-direccao" onSubmit={submeter}>
      {erro && <Alerta>{erro}</Alerta>}
      <Campo rotulo="Nome completo" name="nome" minLength={3} required />
      <Campo rotulo="Email" name="email" type="email" autoComplete="off" required />
      <Campo rotulo="Contacto" name="contacto" type="tel" required />
      <Campo rotulo="Palavra-passe" name="palavraPasse" type="password" autoComplete="new-password" minLength={8} required />
      <Campo rotulo="Confirmar palavra-passe" name="confirmacao" type="password" autoComplete="new-password" minLength={8} required />
      <Button type="submit" aCarregar={aEnviar}>Criar conta</Button>
    </form>
  )
}
