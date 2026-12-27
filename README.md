# Caderneta Digital do Coordenador de Turno

## Sobre o projecto

A **Caderneta Digital do Coordenador de Turno** é uma aplicação web destinada a apoiar o registo e a gestão das ocorrências durante o turno escolar.

O sistema pretende substituir ou complementar os registos manuais, permitindo organizar informações sobre turmas, alunos, ocorrências e medidas aplicadas.

## Objectivo

Desenvolver uma aplicação que facilite o acompanhamento das ocorrências escolares e permita consultar o histórico individual de cada aluno.

## Funcionalidades principais (MVP)

- **Autenticação:** permitir que os utilizadores iniciem e terminem sessão.
- **Perfis e permissões:** controlar o acesso às funcionalidades de acordo com o perfil do utilizador.
- **Gestão de turmas:** registar, consultar, actualizar e remover turmas.
- **Gestão de alunos:** registar e organizar os alunos por turma.
- **Gestão de ocorrências:** registar ocorrências e associar vários alunos a uma mesma ocorrência.
- **Gestão de medidas:** registar as medidas aplicadas em consequência das ocorrências.
- **Histórico individual:** consultar o histórico de ocorrências e medidas de cada aluno.

## Tecnologias utilizadas

### Frontend
- **React:** desenvolvimento da interface de utilizador.
- **Vite:** ferramenta de desenvolvimento e compilação.
- **React Router:** gestão da navegação e das rotas.
- **Oxlint:** análise estática do código.

### Backend
- **Node.js:** ambiente de execução do JavaScript no servidor.
- **Express:** framework para construção da API.
- **bcryptjs:** criação e verificação de hashes de palavras-passe.
- **express-session:** gestão de sessões dos utilizadores.
- **connect-pg-simple:** armazenamento das sessões no PostgreSQL.
- **CORS:** configuração da comunicação entre frontend e backend.
- **dotenv:** gestão de variáveis de ambiente.

### Base de dados
- **PostgreSQL:** sistema de gestão de base de dados relacional.
- **node-postgres (pg):** biblioteca de comunicação entre Node.js e PostgreSQL.

### Ferramentas de desenvolvimento e gestão
- **Git:** controlo de versões.
- **GitHub:** alojamento do repositório e colaboração.
- **GitHub Projects:** gestão das Issues, tarefas e Sprints.
- **npm:** gestão das dependências e execução dos scripts.

## Estrutura do projecto

```text
Caderneta_Digital_do_Coordenador/
│
├── app/
│   ├── backend/
│   ├── database/
│   └── frontend/
│
├── docs/
│   └── requisitos.md
│
├── sprints/
│   ├── sprint-1.md
│   ├── sprint-2.md
│   ├── sprint-3.md
│   ├── sprint-4.md
│   └── sprint-5.md
│
├── README.md
└── processo.md
```

## Organização do trabalho

O projecto é desenvolvido seguindo uma abordagem Scrum, com organização do Product Backlog, planeamento das Sprints, acompanhamento das tarefas, revisões e retrospectivas.

O acompanhamento do trabalho é realizado através do **GitHub Projects**, utilizando Issues, responsáveis, etiquetas, prioridades e estados.

## Equipa

Projecto desenvolvido em grupo no âmbito da unidade curricular de Engenharia de Software I.

## Estado do projecto

Em desenvolvimento.