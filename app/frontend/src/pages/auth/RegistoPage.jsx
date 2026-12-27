import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { registar } from '../../api/auth.js'
import { Alerta } from '../../components/ui/Alerta.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Campo } from '../../components/ui/Campo.jsx'
import { CAMINHOS } from '../../routes/caminhos.js'

export function RegistoPage() {
  const navegar = useNavigate()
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
      const { mensagem } = await registar(dados)
      navegar(CAMINHOS.login, { state: { mensagem } })
    } catch (e) {
      setErro(e.message)
      setAEnviar(false)
    }
  }

  return (
    <form onSubmit={submeter}>
      <h1>Pedir registo</h1>
      {erro && <Alerta>{erro}</Alerta>}
      <Campo rotulo="Nome completo" name="nome" autoComplete="name" minLength={3} required />
      <Campo rotulo="Email" name="email" type="email" autoComplete="email" required />
      <Campo rotulo="Contacto" name="contacto" type="tel" autoComplete="tel" required />
      <Campo rotulo="Palavra-passe" name="palavraPasse" type="password" autoComplete="new-password" minLength={8} required />
      <Campo rotulo="Confirmar palavra-passe" name="confirmacao" type="password" autoComplete="new-password" minLength={8} required />
      <Button type="submit" aCarregar={aEnviar}>Enviar pedido</Button>
      <p>
        <Link to={CAMINHOS.login}>Voltar ao início de sessão</Link>
      </p>
    </form>
  )
}
