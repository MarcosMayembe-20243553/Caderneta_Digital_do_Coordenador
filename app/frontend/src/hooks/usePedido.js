import { useCallback, useEffect, useState } from 'react'

// Carrega dados ao abrir uma página e gere os estados "a carregar", "erro" e "dados".
// "funcao" tem de ser estável (definida fora do componente ou com useCallback).
export function usePedido(funcao) {
  const [estado, setEstado] = useState({ dados: null, erro: null, aCarregar: true })
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    const controlador = new AbortController()

    funcao({ signal: controlador.signal })
      .then((dados) => {
        if (!controlador.signal.aborted) setEstado({ dados, erro: null, aCarregar: false })
      })
      .catch((erro) => {
        if (!controlador.signal.aborted) {
          setEstado({ dados: null, erro: erro.message, aCarregar: false })
        }
      })

    return () => controlador.abort()
  }, [funcao, tentativa])

  const repetir = useCallback(() => {
    setEstado({ dados: null, erro: null, aCarregar: true })
    setTentativa((n) => n + 1)
  }, [])

  return { ...estado, repetir }
}
