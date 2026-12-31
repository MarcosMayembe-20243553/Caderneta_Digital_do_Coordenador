import { api } from './client.js'

export const listarTurmas = (opcoes) => api.get('/turmas', opcoes)
export const obterTurma = (id, opcoes) => api.get(`/turmas/${id}`, opcoes)
export const guardarTurma = (id, dados) => (id ? api.put(`/turmas/${id}`, dados) : api.post('/turmas', dados))
// recurso: 'turnos', 'cursos' ou 'classes'
export const listarCatalogo = (recurso, opcoes) => api.get(`/${recurso}`, opcoes)
export const criarNoCatalogo = (recurso, designacao) => api.post(`/${recurso}`, { designacao })
