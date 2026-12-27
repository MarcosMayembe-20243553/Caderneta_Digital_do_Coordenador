import { useCallback, useEffect, useState } from 'react'

// Carrega dados ao abrir uma página e gere os estados "a carregar", "erro" e "dados".
// "funcao" tem de ser estável (definida fora do componente ou com useCallback).
export function usePedido(funcao) {
  const [estado, setEstado] = useState({ dados: null, erro: null, aCarregar: true })

  const carregar = useCallback(
    (signal) =>
      funcao({ signal })
        .then((dados) => {
          if (!signal?.aborted) setEstado({ dados, erro: null, aCarregar: false })
        })
        .catch((erro) => {
          if (!signal?.aborted) setEstado({ dados: null, erro: erro.message, aCarregar: false })
        }),
    [funcao],
  )

  useEffect(() => {
    const controlador = new AbortController()
    carregar(controlador.signal)
    return () => controlador.abort()
  }, [carregar])

  const repetir = useCallback(() => {
    setEstado({ dados: null, erro: null, aCarregar: true })
    carregar()
  }, [carregar])

  // "actualizar" volta a pedir os dados sem esconder os que já estão no ecrã
  return { ...estado, repetir, actualizar: carregar }
}
