import { useContext } from 'react'
import { AuthContext } from '../context/authContext.js'

export function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) throw new Error('useAuth só pode ser usado dentro de <AuthProvider>.')
  return contexto
}
