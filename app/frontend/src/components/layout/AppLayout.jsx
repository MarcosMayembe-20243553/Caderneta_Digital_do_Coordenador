import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { navegacaoPara } from '../../routes/navegacao.js'
import { LimiteDeErro } from '../LimiteDeErro.jsx'
import { Alerta } from '../ui/Alerta.jsx'
import { Button } from '../ui/Button.jsx'

export function AppLayout() {
  const { utilizador, permissoes, sair } = useAuth()
  const { pathname } = useLocation()
  const [erro, setErro] = useState(null)

  async function terminar() {
    setErro(null)
    try {
      await sair()
    } catch (e) {
      setErro(e.message)
    }
  }

  return (
    <div className="app">
      <aside className="barra">
        <strong className="marca">Caderneta Digital</strong>
        <nav aria-label="Principal">
          {navegacaoPara(permissoes).map((item) => (
            <NavLink key={item.caminho} to={item.caminho} end={item.caminho === '/'}>
              {item.rotulo}
            </NavLink>
          ))}
        </nav>
        <div className="sessao">
          <span>{utilizador.nome}</span>
          <small>{utilizador.perfil}</small>
          <Button variante="secundario" onClick={terminar}>Terminar sessão</Button>
        </div>
      </aside>

      <main className="conteudo">
        {erro && <Alerta>{erro}</Alerta>}
        <LimiteDeErro key={pathname}>
          <Outlet />
        </LimiteDeErro>
      </main>
    </div>
  )
}
