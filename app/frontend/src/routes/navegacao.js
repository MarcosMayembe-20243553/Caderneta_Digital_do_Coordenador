import { CAMINHOS } from './caminhos.js'

// Para uma nova entrada no menu basta acrescentar uma linha aqui.
const ITENS = [
  { rotulo: 'Início', caminho: CAMINHOS.inicio },
  { rotulo: 'Turmas', caminho: CAMINHOS.turmas, permissao: 'turmas:ver' },
  { rotulo: 'Alunos', caminho: '/alunos', permissao: 'alunos:ver' },
  { rotulo: 'Utilizadores', caminho: CAMINHOS.utilizadores, permissao: 'utilizadores:gerir' },
]

export function navegacaoPara(permissoes) {
  return ITENS.filter((item) => !item.permissao || permissoes.includes(item.permissao))
}
