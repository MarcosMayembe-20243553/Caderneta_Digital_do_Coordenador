import { api } from './client.js'

// No login e em /me, o 401 é uma resposta esperada e não "sessão expirada".
export const obterSessao = () => api.get('/auth/me', { ignorar401: true })
export const iniciarSessao = (credenciais) => api.post('/auth/login', credenciais, { ignorar401: true })
export const registar = (dados) => api.post('/auth/registo', dados)
export const terminarSessao = () => api.post('/auth/logout', undefined, { ignorar401: true })
