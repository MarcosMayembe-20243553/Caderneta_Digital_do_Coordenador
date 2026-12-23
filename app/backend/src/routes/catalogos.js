import express from "express";
import { pool } from "../db.js";
import { requireAuth, requirePermissao } from "../middleware/autenticacao.js";
import { validarDesignacao, validarId } from "../validacao.js";

// Cria as rotas de um cadastro simples (turno, curso ou classe).
// "tabela" e "id" vêm do nosso código, nunca do utilizador.
export function criarCatalogo({ tabela, id, nome }) {
    const router = express.Router();

    router.use(requireAuth);

    router.get("/", requirePermissao("turmas:ver"), async (req, res) => {
        try {
            const r = await pool.query(
                `SELECT ${id}, designacao FROM ${tabela} ORDER BY designacao`
            );
            return res.status(200).json({ total: r.rowCount, itens: r.rows });
        } catch (error) {
            console.error(`Erro ao listar ${nome}:`, error.message);
            return res.status(500).json({ mensagem: `Não foi possível consultar: ${nome}.` });
        }
    });

    router.post("/", requirePermissao("turmas:gerir"), async (req, res) => {
        try {
            const { designacao, erro } = validarDesignacao(req.body?.designacao);
            if (erro) return res.status(400).json({ mensagem: erro });

            const r = await pool.query(
                `INSERT INTO ${tabela} (designacao) VALUES ($1)
                 RETURNING ${id}, designacao`,
                [designacao]
            );
            return res.status(201).json({ mensagem: "Registo criado com sucesso.", item: r.rows[0] });
        } catch (error) {
            if (error.code === "23505") {
                return res.status(409).json({ mensagem: "Já existe um registo com esta designação." });
            }
            console.error(`Erro ao criar ${nome}:`, error.message);
            return res.status(500).json({ mensagem: "Não foi possível criar o registo." });
        }
    });

    router.put("/:id", requirePermissao("turmas:gerir"), async (req, res) => {
        try {
            const idValido = validarId(req.params.id);
            if (!idValido) return res.status(400).json({ mensagem: "Identificador inválido." });

            const { designacao, erro } = validarDesignacao(req.body?.designacao);
            if (erro) return res.status(400).json({ mensagem: erro });

            const r = await pool.query(
                `UPDATE ${tabela} SET designacao = $1 WHERE ${id} = $2
                 RETURNING ${id}, designacao`,
                [designacao, idValido]
            );
            if (r.rowCount === 0) return res.status(404).json({ mensagem: "Registo não encontrado." });

            return res.status(200).json({ mensagem: "Registo actualizado com sucesso.", item: r.rows[0] });
        } catch (error) {
            if (error.code === "23505") {
                return res.status(409).json({ mensagem: "Já existe um registo com esta designação." });
            }
            console.error(`Erro ao actualizar ${nome}:`, error.message);
            return res.status(500).json({ mensagem: "Não foi possível actualizar o registo." });
        }
    });

    router.delete("/:id", requirePermissao("turmas:gerir"), async (req, res) => {
        try {
            const idValido = validarId(req.params.id);
            if (!idValido) return res.status(400).json({ mensagem: "Identificador inválido." });

            const r = await pool.query(
                `DELETE FROM ${tabela} WHERE ${id} = $1 RETURNING ${id}, designacao`,
                [idValido]
            );
            if (r.rowCount === 0) return res.status(404).json({ mensagem: "Registo não encontrado." });

            return res.status(200).json({ mensagem: "Registo removido com sucesso.", item: r.rows[0] });
        } catch (error) {
            if (error.code === "23503") {
                return res.status(409).json({ mensagem: "Não pode ser removido: está a ser usado por turmas." });
            }
            console.error(`Erro ao remover ${nome}:`, error.message);
            return res.status(500).json({ mensagem: "Não foi possível remover o registo." });
        }
    });

    return router;
}

export const turnoRoutes = criarCatalogo({ tabela: "turno", id: "id_turno", nome: "turnos" });
export const cursoRoutes = criarCatalogo({ tabela: "curso", id: "id_curso", nome: "cursos" });
export const classeRoutes = criarCatalogo({ tabela: "classe", id: "id_classe", nome: "classes" });
