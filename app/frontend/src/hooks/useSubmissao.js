import { useState } from 'react'

// Estado comum dos formulários: erro e "a enviar"
export function useSubmissao() {
  const [erro, setErro] = useState(null)
  const [aEnviar, setAEnviar] = useState(false)

  async function submeter(operacao) {
    setErro(null)
    setAEnviar(true)
    try {
      await operacao()
    } catch (e) {
      setErro(e.message)
    }
    setAEnviar(false)
  }

  return { erro, aEnviar, submeter }
}
