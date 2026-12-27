# Frontend — Caderneta Digital

React + Vite + React Router.

## Executar

1. Arrancar o backend: `cd ../backend && npm install && npm run dev` (porta 3000).
2. Arrancar o frontend: `npm install && npm run dev` e abrir http://localhost:5173.

## Estrutura

```text
src/
├── api/          comunicação com o backend (client.js trata os erros)
├── components/   ui/ (reutilizáveis), layout/ e LimiteDeErro
├── context/      sessão do utilizador
├── hooks/        useAuth, usePedido
├── pages/        uma página por rota
├── routes/       rotas, guardas de acesso e menu
└── styles/       CSS global
```

## Acrescentar uma página

1. Criar as funções do pedido em `api/`.
2. Criar a página em `pages/`, usando `Pagina` e `usePedido`.
3. Acrescentar o caminho em `routes/caminhos.js` e a rota em `routes/AppRoutes.jsx`.
4. Se aparecer no menu, acrescentar uma linha em `routes/navegacao.js`.
