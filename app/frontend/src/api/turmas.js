import { api } from './client.js'

export const listarTurmas = (opcoes) => api.get('/turmas', opcoes)
