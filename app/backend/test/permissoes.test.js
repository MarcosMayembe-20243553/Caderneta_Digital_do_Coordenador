import { test } from "node:test";
import assert from "node:assert/strict";
import { temPermissao } from "../src/permissoes.js";

test("só o Coordenador gere turmas e utilizadores", () => {
    for (const permissao of ["turmas:gerir", "utilizadores:gerir"]) {
        assert.equal(temPermissao("COORDENADOR", permissao), true);
        assert.equal(temPermissao("DIRECCAO", permissao), false);
        assert.equal(temPermissao("PROFESSOR", permissao), false);
    }
});

test("os três perfis podem ver turmas", () => {
    for (const perfil of ["COORDENADOR", "DIRECCAO", "PROFESSOR"]) {
        assert.equal(temPermissao(perfil, "turmas:ver"), true);
    }
});

test("perfil desconhecido não tem acesso", () => {
    for (const perfil of [undefined, "ALUNO", "toString"]) {
        assert.equal(temPermissao(perfil, "turmas:ver"), false);
    }
});
