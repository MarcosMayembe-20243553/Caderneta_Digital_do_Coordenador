import { Link } from 'react-router'
import { Pagina } from '../components/ui/Pagina.jsx'

export function SemPermissaoPage() {
  return (
    <Pagina titulo="Sem permissão" descricao="O seu perfil não tem acesso a esta página.">
      <Link to="/">Voltar ao início</Link>
    </Pagina>
  )
}
