import express from "express";
import { pool } from "../db.js";
import { requireAuth, requirePermissao } from "../middleware/autenticacao.js";
import { validarId, validarTurma } from "../validacao.js";

const router = express.Router();

router.use(requireAuth);

const SELECT_TURMA = `
    SELECT
        t.id_turma,
        t.designacao,
        t.ano_lectivo,
        t.id_turno,  tu.designacao AS turno,
        t.id_curso,  cu.designacao AS curso,
        t.id_classe, cl.designacao AS classe
    FROM turma t
    JOIN turno  tu ON tu.id_turno  = t.id_turno
    JOIN curso  cu ON cu.id_curso  = t.id_curso
    JOIN classe cl ON cl.id_classe = t.id_classe
`;

// Listar turmas (filtro opcional: ?anoLectivo=2026/2027)
router.get("/", requirePermissao("turmas:ver"), async (req, res) => {
    try {
        const ano = typeof req.query.anoLectivo === "string" ? req.query.anoLectivo : null;

        const r = await pool.query(
            `${SELECT_TURMA}
             WHERE ($1::text IS NULL OR t.ano_lectivo = $1)
             ORDER BY t.ano_lectivo DESC, cl.designacao, cu.designacao, t.designacao`,
            [ano]
        );
        return res.status(200).json({ total: r.rowCount, turmas: r.rows });
    } catch (error) {
        console.error("Erro ao listar turmas:", error.message);
        return res.status(500).json({ mensagem: "Não foi possível consultar as turmas." });
    }
});

// Consultar uma turma
router.get("/:id", requirePermissao("turmas:ver"), async (req, res) => {
    try {
        const id = validarId(req.params.id);
        if (!id) return res.status(400).json({ mensagem: "Identificador inválido." });

        const r = await pool.query(`${SELECT_TURMA} WHERE t.id_turma = $1`, [id]);
        if (r.rowCount === 0) return res.status(404).json({ mensagem: "Turma não encontrada." });

        return res.status(200).json({ turma: r.rows[0] });
    } catch (error) {
        console.error("Erro ao consultar turma:", error.message);
        return res.status(500).json({ mensagem: "Não foi possível consultar a turma." });
    }
});

// Criar turma
router.post("/", requirePermissao("turmas:gerir"), async (req, res) => {
    try {
        const { dados, erro } = validarTurma(req.body);
        if (erro) return res.status(400).json({ mensagem: erro });

        const r = await pool.query(
            `INSERT INTO turma (designacao, ano_lectivo, id_turno, id_curso, id_classe)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id_turma`,
            [dados.designacao, dados.anoLectivo, dados.idTurno, dados.idCurso, dados.idClasse]
        );

        const turma = await pool.query(`${SELECT_TURMA} WHERE t.id_turma = $1`, [r.rows[0].id_turma]);
        return res.status(201).json({ mensagem: "Turma criada com sucesso.", turma: turma.rows[0] });
    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({ mensagem: "Já existe uma turma igual neste ano lectivo." });
        }
        if (error.code === "23503") {
            return res.status(400).json({ mensagem: "O turno, o curso ou a classe escolhido não existe." });
        }
        console.error("Erro ao criar turma:", error.message);
        return res.status(500).json({ mensagem: "Não foi possível criar a turma." });
    }
});

// Actualizar turma
router.put("/:id", requirePermissao("turmas:gerir"), async (req, res) => {
    try {
        const id = validarId(req.params.id);
        if (!id) return res.status(400).json({ mensagem: "Identificador inválido." });

        const { dados, erro } = validarTurma(req.body);
        if (erro) return res.status(400).json({ mensagem: erro });

        const r = await pool.query(
            `UPDATE turma
             SET designacao = $1, ano_lectivo = $2,
                 id_turno = $3, id_curso = $4, id_classe = $5
             WHERE id_turma = $6
             RETURNING id_turma`,
            [dados.designacao, dados.anoLectivo, dados.idTurno, dados.idCurso, dados.idClasse, id]
        );
        if (r.rowCount === 0) return res.status(404).json({ mensagem: "Turma não encontrada." });

        const turma = await pool.query(`${SELECT_TURMA} WHERE t.id_turma = $1`, [id]);
        return res.status(200).json({ mensagem: "Turma actualizada com sucesso.", turma: turma.rows[0] });
    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({ mensagem: "Já existe uma turma igual neste ano lectivo." });
        }
        if (error.code === "23503") {
            return res.status(400).json({ mensagem: "O turno, o curso ou a classe escolhido não existe." });
        }
        console.error("Erro ao actualizar turma:", error.message);
        return res.status(500).json({ mensagem: "Não foi possível actualizar a turma." });
    }
});

// Remover turma
router.delete("/:id", requirePermissao("turmas:gerir"), async (req, res) => {
    try {
        const id = validarId(req.params.id);
        if (!id) return res.status(400).json({ mensagem: "Identificador inválido." });

        const r = await pool.query(
            "DELETE FROM turma WHERE id_turma = $1 RETURNING id_turma, designacao",
            [id]
        );
        if (r.rowCount === 0) return res.status(404).json({ mensagem: "Turma não encontrada." });

        return res.status(200).json({ mensagem: "Turma removida com sucesso.", turma: r.rows[0] });
    } catch (error) {
        // Quando existir a tabela de alunos, uma turma com alunos não poderá ser apagada
        if (error.code === "23503") {
            return res.status(409).json({ mensagem: "Não pode ser removida: tem registos associados." });
        }
        console.error("Erro ao remover turma:", error.message);
        return res.status(500).json({ mensagem: "Não foi possível remover a turma." });
    }
});

export default router;
