// Único ponto de contacto com o backend. As páginas nunca chamam fetch directamente.
const BASE_URL = import.meta.env.VITE_API_URL || '/api'
const TEMPO_LIMITE = 10000

export class ApiError extends Error {
  constructor(mensagem, estado = 0) {
    super(mensagem)
    this.name = 'ApiError'
    this.estado = estado // código HTTP; 0 = sem resposta
  }
}

let aoExpirarSessao = null

// O AuthProvider regista aqui o que fazer quando o backend responde 401.
export function definirAoExpirarSessao(funcao) {
  aoExpirarSessao = funcao
}

const MENSAGENS = {
  401: 'É necessário iniciar sessão.',
  403: 'Não tem permissão para realizar esta operação.',
  404: 'O recurso pedido não existe.',
}

function mensagemPorEstado(estado) {
  if (estado >= 500) return 'O servidor não está disponível. Tente novamente dentro de instantes.'
  return MENSAGENS[estado] || 'Não foi possível concluir o pedido.'
}

export async function pedir(caminho, { method = 'GET', body, signal, ignorar401 = false } = {}) {
  const limite = AbortSignal.timeout(TEMPO_LIMITE)
  let resposta
  let dados

  try {
    resposta = await fetch(`${BASE_URL}${caminho}`, {
      method,
      credentials: 'include', // envia o cookie da sessão
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: signal ? AbortSignal.any([signal, limite]) : limite,
    })
    // Respostas sem JSON (ex.: erro do proxy) ficam como null
    dados = await resposta.json().catch(() => null)
  } catch (erro) {
    if (signal?.aborted) throw erro // cancelado pela própria aplicação
    throw new ApiError(
      limite.aborted
        ? 'O servidor demorou demasiado a responder.'
        : 'Não foi possível ligar ao servidor. Verifique a ligação.',
    )
  }

  if (!resposta.ok) {
    if (resposta.status === 401 && !ignorar401) aoExpirarSessao?.()
    throw new ApiError(dados?.mensagem || mensagemPorEstado(resposta.status), resposta.status)
  }

  if (dados === null && resposta.status !== 204) {
    throw new ApiError('O servidor devolveu uma resposta inválida.', resposta.status)
  }

  return dados
}

export const api = {
  get: (caminho, opcoes) => pedir(caminho, opcoes),
  post: (caminho, body, opcoes) => pedir(caminho, { ...opcoes, method: 'POST', body }),
  put: (caminho, body, opcoes) => pedir(caminho, { ...opcoes, method: 'PUT', body }),
  patch: (caminho, body, opcoes) => pedir(caminho, { ...opcoes, method: 'PATCH', body }),
  delete: (caminho, opcoes) => pedir(caminho, { ...opcoes, method: 'DELETE' }),
}
