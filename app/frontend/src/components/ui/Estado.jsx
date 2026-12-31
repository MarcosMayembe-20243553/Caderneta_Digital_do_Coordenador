import { Alerta } from './Alerta.jsx'
import { Carregando } from './Carregando.jsx'

// Mostra "a carregar" ou o erro de um usePedido; com dados, mostra o conteúdo
export function Estado({ pedido, children }) {
  if (pedido.aCarregar) return <Carregando />
  if (pedido.erro) return <Alerta aoRepetir={pedido.repetir}>{pedido.erro}</Alerta>
  return children(pedido.dados)
}
