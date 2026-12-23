import { test } from "node:test";
import assert from "node:assert/strict";
import { validarAnoLectivo, validarDesignacao, validarId, validarTurma } from "../src/validacao.js";

test("ano lectivo: aceita 2026/2027 e rejeita o resto", () => {
    assert.equal(validarAnoLectivo(" 2026/2027 ").anoLectivo, "2026/2027");
    for (const mau of ["2026/2028", "2026-2027", "26/27", "", null, 2026]) {
        assert.ok(validarAnoLectivo(mau).erro, `devia rejeitar ${mau}`);
    }
});

test("designação: obrigatória, sem espaços nas pontas, máximo 60", () => {
    assert.equal(validarDesignacao("  Manhã ").designacao, "Manhã");
    for (const mau of ["", "   ", "x".repeat(61), undefined, 5]) {
        assert.ok(validarDesignacao(mau).erro);
    }
});

test("id: só inteiros positivos", () => {
    assert.equal(validarId("7"), 7);
    for (const mau of ["0", "-1", "1.5", "abc", "", null, undefined]) {
        assert.equal(validarId(mau), null);
    }
});

test("turma: exige turno, curso e classe", () => {
    const boa = { designacao: "A", anoLectivo: "2026/2027", idTurno: 1, idCurso: 2, idClasse: 3 };
    assert.deepEqual(validarTurma(boa).dados, boa);
    assert.ok(validarTurma({ ...boa, idCurso: undefined }).erro);
    assert.ok(validarTurma({ ...boa, anoLectivo: "2026" }).erro);
    assert.ok(validarTurma(undefined).erro);
});
