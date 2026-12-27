import { Pagina } from '../components/ui/Pagina.jsx'
import { useAuth } from '../hooks/useAuth.js'

export function InicioPage() {
  const { utilizador } = useAuth()

  return (
    <Pagina titulo={`Olá, ${utilizador.nome}`} descricao="Escolha uma secção no menu para começar." />
  )
}
