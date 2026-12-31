import express from "express";
import { pool } from "../db.js";
import { requireAuth, requirePermissao } from "../middleware/autenticacao.js";
import { validarId } from "../validacao.js";
import { validarAluno } from "../validacaoAluno.js";

const router = express.Router();

router.use(requireAuth);

const SELECT_ALUNO = `
    SELECT a.id_aluno, a.numero_processo, a.nome,
           to_char(a.data_nascimento, 'YYYY-MM-DD') AS data_nascimento,
           a.id_turma, t.designacao AS turma, t.ano_lectivo
    FROM aluno a
    LEFT JOIN turma t ON t.id_turma = a.id_turma
`;

// Listar e pesquisar: ?q=nome ou número de processo &idTurma=1
router.get("/", requirePermissao("alunos:ver"), async (req, res) => {
    try {
        const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
        const padrao = q ? `%${q.replace(/[\\%_]/g, "\\$&")}%` : null;
        const idTurma = req.query.idTurma ? validarId(req.query.idTurma) : null;
        if (req.query.idTurma && !idTurma) return res.status(400).json({ mensagem: "Identificador inválido." });

        const r = await pool.query(
            `${SELECT_ALUNO}
             WHERE ($1::text IS NULL OR a.nome ILIKE $1 OR a.numero_processo ILIKE $1)
               AND ($2::int IS NULL OR a.id_turma = $2)
             ORDER BY a.nome`,
            [padrao, idTurma]
        );
        return res.json({ total: r.rowCount, alunos: r.rows });
    } catch (error) {
        console.error("Erro ao listar alunos:", error.message);
        return res.status(500).json({ mensagem: "Não foi possível consultar os alunos." });
    }
});

router.get("/:id", requirePermissao("alunos:ver"), async (req, res) => {
    try {
        const id = validarId(req.params.id);
        if (!id) return res.status(400).json({ mensagem: "Identificador inválido." });

        const aluno = await pool.query(`${SELECT_ALUNO} WHERE a.id_aluno = $1`, [id]);
        if (aluno.rowCount === 0) return res.status(404).json({ mensagem: "Aluno não encontrado." });

        const encarregados = await pool.query(
            `SELECT e.id_encarregado, e.nome, e.telefone, e.email
             FROM aluno_encarregado ae JOIN encarregado e USING (id_encarregado)
             WHERE ae.id_aluno = $1 ORDER BY ae.posicao`,
            [id]
        );
        const historico = await pool.query(
            `SELECT h.id_historico, t.designacao AS turma, t.ano_lectivo,
                    to_char(h.data_inicio, 'DD/MM/YYYY') AS data_inicio,
                    to_char(h.data_fim, 'DD/MM/YYYY') AS data_fim
             FROM historico_turma h JOIN turma t USING (id_turma)
             WHERE h.id_aluno = $1 ORDER BY h.id_historico DESC`,
            [id]
        );
        return res.json({
            aluno: { ...aluno.rows[0], encarregados: encarregados.rows, historico: historico.rows }
        });
    } catch (error) {
        console.error("Erro ao consultar aluno:", error.message);
        return res.status(500).json({ mensagem: "Não foi possível consultar o aluno." });
    }
});

// Cria (sem :id) ou actualiza (com :id). Tudo numa transacção.
async function guardar(req, res) {
    const novo = req.params.id === undefined;
    const id = novo ? null : validarId(req.params.id);
    if (!novo && !id) return res.status(400).json({ mensagem: "Identificador inválido." });

    const { dados, erro } = validarAluno(req.body);
    if (erro) return res.status(400).json({ mensagem: erro });

    let client;
    try {
        client = await pool.connect();
        await client.query("BEGIN");

        const valores = [dados.numeroProcesso, dados.nome, dados.dataNascimento, dados.idTurma];
        let idAluno = id;
        let turmaAnterior = null;

        if (novo) {
            const r = await client.query(
                `INSERT INTO aluno (numero_processo, nome, data_nascimento, id_turma)
                 VALUES ($1, $2, $3, $4) RETURNING id_aluno`,
                valores
            );
            idAluno = r.rows[0].id_aluno;
        } else {
            const actual = await client.query("SELECT id_turma FROM aluno WHERE id_aluno = $1 FOR UPDATE", [id]);
            if (actual.rowCount === 0) {
                await client.query("ROLLBACK");
                return res.status(404).json({ mensagem: "Aluno não encontrado." });
            }
            turmaAnterior = actual.rows[0].id_turma;
            await client.query(
                `UPDATE aluno SET numero_processo = $1, nome = $2, data_nascimento = $3, id_turma = $4
                 WHERE id_aluno = $5`,
                [...valores, id]
            );
        }

        if (turmaAnterior !== dados.idTurma) {
            await client.query(
                "UPDATE historico_turma SET data_fim = CURRENT_DATE WHERE id_aluno = $1 AND data_fim IS NULL",
                [idAluno]
            );
            if (dados.idTurma) {
                await client.query("INSERT INTO historico_turma (id_aluno, id_turma) VALUES ($1, $2)", [idAluno, dados.idTurma]);
            }
        }

        // Substitui as associações e apaga os encarregados que ficaram sem alunos
        const antigos = await client.query(
            "DELETE FROM aluno_encarregado WHERE id_aluno = $1 RETURNING id_encarregado",
            [idAluno]
        );
        await client.query(
            `DELETE FROM encarregado e WHERE e.id_encarregado = ANY($1::int[])
             AND NOT EXISTS (SELECT 1 FROM aluno_encarregado ae WHERE ae.id_encarregado = e.id_encarregado)`,
            [antigos.rows.map((l) => l.id_encarregado)]
        );

        for (const [indice, e] of dados.encarregados.entries()) {
            // Mesmo nome e telefone = mesmo encarregado (ex.: irmãos)
            const r = await client.query(
                `INSERT INTO encarregado (nome, telefone, email) VALUES ($1, $2, $3)
                 ON CONFLICT (LOWER(nome), telefone)
                 DO UPDATE SET nome = EXCLUDED.nome, email = COALESCE(EXCLUDED.email, encarregado.email)
                 RETURNING id_encarregado`,
                [e.nome, e.telefone, e.email]
            );
            await client.query(
                "INSERT INTO aluno_encarregado (id_aluno, posicao, id_encarregado) VALUES ($1, $2, $3)",
                [idAluno, indice + 1, r.rows[0].id_encarregado]
            );
        }

        await client.query("COMMIT");
        return res.status(novo ? 201 : 200).json({
            mensagem: novo ? "Aluno registado com sucesso." : "Aluno actualizado com sucesso.",
            aluno: { id_aluno: idAluno }
        });
    } catch (error) {
        await client?.query("ROLLBACK").catch(() => {});
        if (error.code === "23505") {
            return res.status(409).json({ mensagem: "Já existe um aluno com este número de processo." });
        }
        if (error.code === "23503") {
            return res.status(400).json({ mensagem: "A turma escolhida não existe." });
        }
        console.error("Erro ao guardar aluno:", error.message);
        return res.status(500).json({ mensagem: "Não foi possível guardar o aluno." });
    } finally {
        client?.release();
    }
}

router.post("/", requirePermissao("alunos:gerir"), guardar);
router.put("/:id", requirePermissao("alunos:gerir"), guardar);

export default router;
