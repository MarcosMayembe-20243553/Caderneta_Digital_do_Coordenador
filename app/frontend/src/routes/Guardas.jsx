import { Navigate, Outlet, useLocation } from 'react-router'
import { Alerta } from '../components/ui/Alerta.jsx'
import { Carregando } from '../components/ui/Carregando.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { CAMINHOS, INICIO_POR_PERFIL } from './caminhos.js'

// Estas guardas só controlam o que se mostra. A segurança real está no backend.

export function EsperarSessao() {
  const { estado, erro, recarregar } = useAuth()

  if (estado === 'a-carregar') return <Carregando />
  if (estado === 'erro') {
    return (
      <main className="ecra-central">
        <Alerta aoRepetir={recarregar}>{erro}</Alerta>
      </main>
    )
  }
  return <Outlet />
}

export function RotaProtegida({ permissao, perfil }) {
  const { estado, utilizador, permissoes } = useAuth()
  const local = useLocation()

  if (estado !== 'autenticado') {
    return <Navigate to={CAMINHOS.login} replace state={{ de: local.pathname }} />
  }
  if ((permissao && !permissoes.includes(permissao)) || (perfil && utilizador.perfil !== perfil)) {
    return <Navigate to={CAMINHOS.semPermissao} replace />
  }
  return <Outlet />
}

export function SoVisitantes() {
  const { estado } = useAuth()
  const local = useLocation()

  if (estado === 'autenticado') {
    // Não volta à página inicial de um perfil: o novo utilizador pode ter outro perfil
    const de = local.state?.de
    const destino = de && !Object.values(INICIO_POR_PERFIL).includes(de) ? de : CAMINHOS.inicio
    return <Navigate to={destino} replace />
  }
  return <Outlet />
}
