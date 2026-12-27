import { useCallback, useEffect, useState } from 'react'
import { iniciarSessao, obterSessao, terminarSessao } from '../api/auth.js'
import { definirAoExpirarSessao } from '../api/client.js'
import { AuthContext } from './authContext.js'

const ANONIMO = { estado: 'anonimo', utilizador: null, permissoes: [] }

async function lerSessao() {
  try {
    const { utilizador, permissoes } = await obterSessao()
    return { estado: 'autenticado', utilizador, permissoes }
  } catch (erro) {
    if (erro.estado === 401) return ANONIMO
    return { ...ANONIMO, estado: 'erro', erro: erro.message }
  }
}

export function AuthProvider({ children }) {
  const [sessao, setSessao] = useState({ ...ANONIMO, estado: 'a-carregar' })

  const recarregar = useCallback(async () => {
    setSessao(await lerSessao())
  }, [])

  useEffect(() => {
    definirAoExpirarSessao(() => setSessao(ANONIMO))
    lerSessao().then(setSessao) // recupera a sessão ao abrir ou actualizar a página
    return () => definirAoExpirarSessao(null)
  }, [])

  async function entrar(credenciais) {
    await iniciarSessao(credenciais)
    const nova = await lerSessao() // traz também as permissões
    if (nova.estado !== 'autenticado') {
      throw new Error(nova.erro || 'A sessão não foi guardada. Verifique os cookies do navegador.')
    }
    setSessao(nova)
  }

  async function sair() {
    await terminarSessao()
    setSessao(ANONIMO)
  }

  return (
    <AuthContext.Provider value={{ ...sessao, entrar, sair, recarregar }}>
      {children}
    </AuthContext.Provider>
  )
}
