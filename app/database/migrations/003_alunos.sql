-- Alunos, encarregados e histórico de turmas (segundo o modelo conceptual)
BEGIN;

CREATE TABLE aluno (
    id_aluno INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    numero_processo VARCHAR(20) NOT NULL,
    nome VARCHAR(120) NOT NULL,
    data_nascimento DATE NOT NULL,
    id_turma INTEGER REFERENCES turma(id_turma) ON DELETE RESTRICT  -- turma actual (0 ou 1)
);
CREATE UNIQUE INDEX uq_aluno_processo ON aluno (LOWER(numero_processo));

CREATE TABLE encarregado (
    id_encarregado INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    email VARCHAR(120)
);
CREATE UNIQUE INDEX uq_encarregado ON encarregado (LOWER(nome), telefone);

-- A posição (1 ou 2) garante na base de dados o máximo de dois por aluno
CREATE TABLE aluno_encarregado (
    id_aluno INTEGER NOT NULL REFERENCES aluno(id_aluno) ON DELETE CASCADE,
    posicao SMALLINT NOT NULL CHECK (posicao IN (1, 2)),
    id_encarregado INTEGER NOT NULL REFERENCES encarregado(id_encarregado),
    PRIMARY KEY (id_aluno, posicao),
    UNIQUE (id_aluno, id_encarregado)
);

CREATE TABLE historico_turma (
    id_historico INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_aluno INTEGER NOT NULL REFERENCES aluno(id_aluno) ON DELETE CASCADE,
    id_turma INTEGER NOT NULL REFERENCES turma(id_turma) ON DELETE RESTRICT,
    data_inicio DATE NOT NULL DEFAULT CURRENT_DATE,
    data_fim DATE
);
CREATE UNIQUE INDEX uq_historico_actual ON historico_turma (id_aluno) WHERE data_fim IS NULL;

COMMIT;
