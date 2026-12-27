import { api } from './client.js'

export const listarPedidosPendentes = (opcoes) => api.get('/coordenador/pedidos-pendentes', opcoes)
export const listarUtilizadores = (opcoes) => api.get('/coordenador/utilizadores', opcoes)
export const aprovarPedido = (id) => api.put(`/coordenador/${id}/aprovar`)
export const rejeitarPedido = (id) => api.delete(`/coordenador/${id}/rejeitar`)
export const desactivarUtilizador = (id) => api.patch(`/coordenador/${id}/desactivar`)
export const activarUtilizador = (id) => api.patch(`/coordenador/${id}/activar`)
export const criarDireccao = (dados) => api.post('/coordenador/direccao', dados)
