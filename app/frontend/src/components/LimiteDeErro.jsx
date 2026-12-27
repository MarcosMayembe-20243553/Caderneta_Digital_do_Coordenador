import { Component } from 'react'

// Apanha erros de renderização para a aplicação não ficar em branco.
// Os erros dos pedidos à API são tratados em api/client.js e usePedido.
export class LimiteDeErro extends Component {
  state = { erro: null }

  static getDerivedStateFromError(erro) {
    return { erro }
  }

  render() {
    if (!this.state.erro) return this.props.children

    return (
      <main className="ecra-central">
        <h1>Algo correu mal</h1>
        <p>A página encontrou um erro inesperado.</p>
        <a href="/">Voltar ao início</a>
      </main>
    )
  }
}
