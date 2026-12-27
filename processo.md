# Processo de Desenvolvimento

## 1. Metodologia

O desenvolvimento da Caderneta Digital do Coordenador de Turno segue uma abordagem baseada no Scrum.

O trabalho é organizado em Sprints, com objectivos e tarefas definidos pela equipa.

## 2. Organização do trabalho

O projecto utiliza o GitHub Projects para gerir o Product Backlog e acompanhar o progresso das Sprints.

As tarefas são registadas através de Issues, às quais são associados responsáveis, prioridades, etiquetas e estimativas de esforço.

## 3. Fluxo de desenvolvimento

O fluxo de trabalho adoptado é:

1. Criar ou seleccionar uma Issue.
2. Criar uma branch para a tarefa.
3. Desenvolver a funcionalidade.
4. Realizar testes e validações.
5. Enviar as alterações para o GitHub.
6. Criar uma Pull Request.
7. Solicitar revisão por outro membro da equipa.
8. Corrigir eventuais problemas identificados.
9. Integrar a Pull Request na branch principal.
10. Actualizar o estado da Issue no GitHub Projects.

## 4. Organização das branches

A branch `main` contém a versão integrada do projecto.

As funcionalidades são desenvolvidas em branches próprias, utilizando nomes descritivos, por exemplo:

- `feature/nome-da-funcionalidade`
- `fix/nome-da-correcao`

## 5. Revisão e integração

As alterações são integradas na branch principal através de Pull Requests.

Sempre que possível, outro membro da equipa deve rever as alterações antes do merge.

## 6. Documentação das Sprints

Cada Sprint possui um documento próprio na pasta `sprints/`.

Os documentos registam o objectivo, o Sprint Backlog, o trabalho realizado, os resultados, as dificuldades e a retrospectiva.

## 7. Ferramentas

- Git e GitHub
- GitHub Projects
- React e Vite
- Node.js e Express
- PostgreSQL