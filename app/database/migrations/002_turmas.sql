-- Turnos, cursos, classes e turmas (issue #5)

CREATE TABLE turno (
    id_turno INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    designacao VARCHAR(60) NOT NULL
);
CREATE UNIQUE INDEX uq_turno_designacao ON turno (LOWER(designacao));

CREATE TABLE curso (
    id_curso INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    designacao VARCHAR(60) NOT NULL
);
CREATE UNIQUE INDEX uq_curso_designacao ON curso (LOWER(designacao));

CREATE TABLE classe (
    id_classe INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    designacao VARCHAR(60) NOT NULL
);
CREATE UNIQUE INDEX uq_classe_designacao ON classe (LOWER(designacao));

-- Cada turma pertence a um turno, a um curso e a uma classe.
-- RESTRICT: não se apaga um turno/curso/classe que ainda tenha turmas.
CREATE TABLE turma (
    id_turma INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    designacao VARCHAR(60) NOT NULL,
    ano_lectivo VARCHAR(9) NOT NULL,
    id_turno INTEGER NOT NULL REFERENCES turno(id_turno) ON DELETE RESTRICT,
    id_curso INTEGER NOT NULL REFERENCES curso(id_curso) ON DELETE RESTRICT,
    id_classe INTEGER NOT NULL REFERENCES classe(id_classe) ON DELETE RESTRICT,

    CONSTRAINT ck_turma_ano_lectivo CHECK (ano_lectivo ~ '^[0-9]{4}/[0-9]{4}$')
);

-- Não pode haver duas turmas iguais no mesmo ano lectivo
CREATE UNIQUE INDEX uq_turma
ON turma (LOWER(designacao), ano_lectivo, id_turno, id_curso, id_classe);
