
-- 1. Criar tabela de perfis
CREATE TABLE perfil (
    id_perfil INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(30) NOT NULL UNIQUE,
    descricao VARCHAR(150)
);

-- 2. Inserir os três perfis da aplicação
INSERT INTO perfil (nome, descricao)
VALUES
    ('COORDENADOR', 'Administrador da aplicação'),
    ('DIRECCAO', 'Consulta de relatórios e indicadores'),
    ('PROFESSOR', 'Registo e consulta das próprias ocorrências');

-- 3. Criar tabela de utilizadores
CREATE TABLE utilizador (
    id_utilizador INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL,
    contacto VARCHAR(30) NOT NULL,
    palavra_passe VARCHAR(255) NOT NULL,
    id_perfil INTEGER NOT NULL,
    estado VARCHAR(15) NOT NULL DEFAULT 'PENDENTE',
    data_criacao TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_utilizador_perfil
        FOREIGN KEY (id_perfil)
        REFERENCES perfil(id_perfil),

    CONSTRAINT ck_utilizador_estado
        CHECK (estado IN ('PENDENTE', 'ACTIVO', 'INACTIVO'))
);

-- 4. Impedir emails duplicados,
-- mesmo quando escritos com maiúsculas ou minúsculas
CREATE UNIQUE INDEX uq_utilizador_email
ON utilizador (LOWER(email));
