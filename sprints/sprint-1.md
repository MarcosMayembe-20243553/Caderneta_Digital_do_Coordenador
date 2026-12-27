# Sprint 1 — Estruturação e desenvolvimento da base da aplicação

## 1. Identificação

- **Projecto:** Caderneta Digital do Coordenador de Turno
- **Sprint:** 1
- **Estado:** Concluída
- **Período:** A confirmar através do histórico da Iteration no GitHub Projects.

## 2. Objectivo da Sprint

Estabelecer as bases técnicas e funcionais da Caderneta Digital do Coordenador de Turno, através da organização inicial do projecto, definição da arquitectura, modelação da base de dados e preparação dos mecanismos fundamentais de autenticação e gestão de utilizadores.

## 3. Trabalho desenvolvido

### 3.1. Estruturação inicial do projecto

Foi preparada a estrutura inicial do repositório e organizada a base de desenvolvimento da aplicação.

Foram estabelecidas as primeiras componentes necessárias para separar as responsabilidades do frontend, backend e base de dados.

### 3.2. Definição da arquitectura e tecnologias

A equipa definiu uma arquitectura de aplicação web, adoptando:

- React e Vite para o frontend;
- Node.js e Express para o backend;
- PostgreSQL para a base de dados.

Esta separação permite desenvolver a interface, a lógica do servidor e a persistência dos dados de forma organizada.

### 3.3. Modelação da base de dados

Foi desenvolvido o modelo conceptual da base de dados utilizando a notação de Chen.

A modelação teve em consideração os principais elementos do domínio escolar, incluindo:

- Utilizadores e perfis;
- Turmas e alunos;
- Histórico de turmas;
- Encarregados de educação;
- Ocorrências;
- Participações e intervenientes;
- Medidas aplicadas aos alunos.

Foram também discutidas as relações entre alunos, ocorrências e medidas, incluindo situações em que uma ocorrência envolve vários alunos.

### 3.4. Preparação do backend

Foi criada a base do servidor utilizando Node.js e Express.

O trabalho incluiu a organização inicial do backend e a preparação dos mecanismos de comunicação com a base de dados PostgreSQL.

### 3.5. Autenticação e gestão de utilizadores

A equipa desenvolveu e integrou mecanismos de autenticação e gestão de contas.

O trabalho integrado incluiu:

- Autenticação dos utilizadores;
- Gestão dos pedidos de registo;
- Aprovação de contas de professores pelo Coordenador;
- Gestão dos perfis;
- Regras de autorização e controlo de acesso;
- Possibilidade de activar e desactivar contas.

As alterações foram integradas através de Pull Requests, incluindo as PRs #8, #9 e #10.

## 4. Organização dos perfis de utilizador

Foram definidos três perfis principais:

| Perfil | Responsabilidade |
|---|---|
| COORDENADOR | Administração do sistema e gestão dos utilizadores. |
| DIRECCAO | Consulta de relatórios e indicadores. |
| PROFESSOR | Registo de ocorrências e consulta das informações associadas ao seu trabalho. |

O Coordenador foi definido como o perfil com responsabilidades administrativas.

## 5. Principais decisões funcionais

Durante a definição do sistema, foram estabelecidas decisões importantes para orientar o desenvolvimento:

- O Coordenador é responsável pela gestão das contas.
- Os professores submetem pedidos de registo sujeitos a aprovação.
- O aluno pode mudar de turma, mantendo-se o histórico das suas turmas anteriores.
- Uma ocorrência pode envolver vários alunos.
- As medidas podem estar associadas a vários alunos.
- A aplicação deve permitir identificar os participantes e intervenientes nas ocorrências.

## 6. Integração do trabalho da equipa

O desenvolvimento foi realizado de forma colaborativa, com utilização de branches e Pull Requests para integrar as alterações na branch principal.

Entre as integrações identificadas no histórico encontram-se:

- PR #8 — Autenticação e gestão de utilizadores;
- PR #9 — Centralização das permissões;
- PR #10 — Complementos às permissões.

O estado integrado do projecto foi posteriormente identificado no commit `27ee524`.

## 7. Resultados alcançados

No final do trabalho documentado, o projecto passou a dispor de:

- Estrutura inicial da aplicação;
- Definição da stack tecnológica;
- Modelo conceptual da base de dados;
- Estrutura inicial do backend;
- Preparação da integração com PostgreSQL;
- Mecanismos de autenticação;
- Gestão de pedidos de registo e contas;
- Regras de autorização e controlo de acesso;
- Definição dos principais perfis de utilizador.

Estes resultados estabeleceram uma base técnica e funcional para o desenvolvimento das restantes funcionalidades.

## 8. Retrospectiva

### O que correu bem?

- A equipa conseguiu definir uma arquitectura tecnológica para o projecto.
- Foram estabelecidas decisões importantes sobre os perfis e responsabilidades dos utilizadores.
- O modelo conceptual permitiu organizar os principais elementos do domínio escolar.
- A utilização de branches e Pull Requests permitiu integrar o trabalho desenvolvido pelos diferentes membros.

### O que poderia ser melhorado?

A equipa deve manter uma documentação mais regular das tarefas, decisões, dificuldades e resultados de cada Sprint, garantindo que o trabalho realizado fica registado durante o desenvolvimento.

### Acções de melhoria

- Manter a documentação das Sprints actualizada.
- Associar as tarefas às respectivas Issues.
- Garantir que cada funcionalidade possui critérios de aceitação e testes.
- Continuar a utilizar Pull Requests e revisão por outros membros.

## 9. Conclusão

A Sprint 1 permitiu estabelecer as bases técnicas e funcionais da Caderneta Digital do Coordenador de Turno.

A estruturação do projecto, a modelação dos dados, a preparação do backend e a integração dos mecanismos de autenticação e permissões constituíram elementos fundamentais para a continuidade do desenvolvimento da aplicação.