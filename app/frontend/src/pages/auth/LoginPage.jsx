import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Alerta } from '../../components/ui/Alerta.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Campo } from '../../components/ui/Campo.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { CAMINHOS } from '../../routes/caminhos.js'

export function LoginPage() {
  const { entrar } = useAuth()
  const local = useLocation()
  const [erro, setErro] = useState(null)
  const [aEnviar, setAEnviar] = useState(false)

  async function submeter(evento) {
    evento.preventDefault()
    setErro(null)
    setAEnviar(true)
    try {
      // Depois de entrar, a guarda SoVisitantes faz o redireccionamento
      await entrar(Object.fromEntries(new FormData(evento.target)))
    } catch (e) {
      setErro(e.message)
      setAEnviar(false)
    }
  }

  return (
    <form onSubmit={submeter}>
      <h1>Iniciar sessão</h1>
      {local.state?.mensagem && <Alerta tipo="sucesso">{local.state.mensagem}</Alerta>}
      {erro && <Alerta>{erro}</Alerta>}
      <Campo rotulo="Email" name="email" type="email" autoComplete="email" required />
      <Campo rotulo="Palavra-passe" name="palavraPasse" type="password" autoComplete="current-password" required />
      <Button type="submit" aCarregar={aEnviar}>Entrar</Button>
      <p>
        É professor e não tem conta? <Link to={CAMINHOS.registo}>Pedir registo</Link>
      </p>
    </form>
  )
}
