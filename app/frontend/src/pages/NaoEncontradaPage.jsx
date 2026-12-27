import { Link } from 'react-router'
import { Pagina } from '../components/ui/Pagina.jsx'

export function NaoEncontradaPage() {
  return (
    <Pagina titulo="Página não encontrada" descricao="O endereço que abriu não existe.">
      <Link to="/">Voltar ao início</Link>
    </Pagina>
  )
}
