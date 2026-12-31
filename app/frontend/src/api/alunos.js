import { api } from './client.js'

export const listarAlunos = (filtros, opcoes) => api.get(`/alunos?${new URLSearchParams(filtros)}`, opcoes)
export const obterAluno = (id, opcoes) => api.get(`/alunos/${id}`, opcoes)
export const guardarAluno = (id, dados) => (id ? api.put(`/alunos/${id}`, dados) : api.post('/alunos', dados))
