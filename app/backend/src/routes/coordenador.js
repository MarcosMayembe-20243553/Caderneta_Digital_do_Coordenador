import bcrypt from "bcryptjs";
import express from "express";
import { pool } from "../db.js";
import {
    requireAuth,
    requireProfile
} from "../middleware/autenticacao.js";

const router = express.Router();

// Todas as rotas deste ficheiro exigem um Coordenador autenticado
router.use(requireAuth, requireProfile("COORDENADOR"));

// 1. Consultar pedidos pendentes
router.get("/pedidos-pendentes", async (req, res) => {
    try {
        const resultado = await pool.query(`
            SELECT
                u.id_utilizador,
                u.nome,
                u.email,
                u.contacto,
                u.data_criacao
            FROM utilizador u
            JOIN perfil p ON u.id_perfil = p.id_perfil
            WHERE u.estado = 'PENDENTE'
            AND p.nome = 'PROFESSOR'
            ORDER BY u.data_criacao ASC
        `);

        return res.status(200).json({
            total: resultado.rowCount,
            pedidos: resultado.rows
        });

    } catch (error) {
        console.error("Erro ao consultar pedidos:", error.message);

        return res.status(500).json({
            mensagem: "Não foi possível consultar os pedidos."
        });
    }
});

// 2. Aprovar pedido de registo
router.put("/:id/aprovar", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: "Identificador inválido."
            });
        }

        const resultado = await pool.query(
            `UPDATE utilizador
             SET estado = 'ACTIVO'
             WHERE id_utilizador = $1
             AND estado = 'PENDENTE'
             AND id_perfil = (
                 SELECT id_perfil
                 FROM perfil
                 WHERE nome = 'PROFESSOR'
             )
             RETURNING id_utilizador, nome, email, estado`,
            [id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({
                mensagem: "Pedido não encontrado ou já não está pendente."
            });
        }

        return res.status(200).json({
            mensagem: "Professor aprovado com sucesso.",
            professor: resultado.rows[0]
        });

    } catch (error) {
        console.error("Erro ao aprovar professor:", error.message);

        return res.status(500).json({
            mensagem: "Não foi possível aprovar o professor."
        });
    }
});

// 3. Rejeitar pedido de registo
router.delete("/:id/rejeitar", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: "Identificador inválido."
            });
        }

        const resultado = await pool.query(
            `DELETE FROM utilizador
             WHERE id_utilizador = $1
             AND estado = 'PENDENTE'
             AND id_perfil = (
                 SELECT id_perfil
                 FROM perfil
                 WHERE nome = 'PROFESSOR'
             )
             RETURNING id_utilizador, nome, email`,
            [id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({
                mensagem: "Pedido não encontrado ou já não está pendente."
            });
        }

        return res.status(200).json({
            mensagem: "Pedido rejeitado e removido com sucesso.",
            professor: resultado.rows[0]
        });

    } catch (error) {
        console.error("Erro ao rejeitar pedido:", error.message);

        return res.status(500).json({
            mensagem: "Não foi possível rejeitar o pedido."
        });
    }
});

 // Criar a conta única da Direcção
router.post("/direccao", async (req, res) => {
    const client = await pool.connect();

    try {
        const { nome, email, contacto, palavraPasse, confirmacao } = req.body;

        // 1. Validar os campos
        if (
            typeof nome !== "string" ||
            typeof email !== "string" ||
            typeof contacto !== "string" ||
            typeof palavraPasse !== "string" ||
            typeof confirmacao !== "string" ||
            !nome.trim() ||
            !email.trim() ||
            !contacto.trim() ||
            !palavraPasse ||
            !confirmacao
        ) {
            return res.status(400).json({
                mensagem: "Todos os campos são obrigatórios."
            });
        }

        const nomeNormalizado = nome.trim();
        const emailNormalizado = email.trim().toLowerCase();
        const contactoNormalizado = contacto.trim();

        // 2. Validar os dados
        if (nomeNormalizado.length < 3) {
            return res.status(400).json({
                mensagem: "O nome deve ter pelo menos 3 caracteres."
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
            return res.status(400).json({
                mensagem: "Introduza um email válido."
            });
        }

        if (palavraPasse.length < 8) {
            return res.status(400).json({
                mensagem: "A palavra-passe deve ter pelo menos 8 caracteres."
            });
        }

        if (palavraPasse !== confirmacao) {
            return res.status(400).json({
                mensagem: "As palavras-passe não coincidem."
            });
        }

        // 3. Gerar o hash
        const hash = await bcrypt.hash(palavraPasse, 12);

        await client.query("BEGIN");

        // 4. Impedir criações simultâneas de várias contas da Direcção
        await client.query("SELECT pg_advisory_xact_lock(842017)");

        // 5. Procurar o perfil da Direcção
        const perfil = await client.query(
            `SELECT id_perfil
             FROM perfil
             WHERE nome = 'DIRECCAO'`
        );

        if (perfil.rowCount === 0) {
            await client.query("ROLLBACK");

            return res.status(500).json({
                mensagem: "Perfil da Direcção não encontrado."
            });
        }

        // 6. Verificar se já existe uma conta da Direcção
        const existente = await client.query(
            `SELECT id_utilizador
             FROM utilizador
             WHERE id_perfil = $1`,
            [perfil.rows[0].id_perfil]
        );

        if (existente.rowCount > 0) {
            await client.query("ROLLBACK");

            return res.status(409).json({
                mensagem: "Já existe uma conta da Direcção."
            });
        }

        // 7. Criar a conta activa
        const resultado = await client.query(
            `INSERT INTO utilizador
                (nome, email, contacto, palavra_passe, id_perfil, estado)
             VALUES ($1, $2, $3, $4, $5, 'ACTIVO')
             RETURNING id_utilizador, nome, email, estado`,
            [
                nomeNormalizado,
                emailNormalizado,
                contactoNormalizado,
                hash,
                perfil.rows[0].id_perfil
            ]
        );

        await client.query("COMMIT");

        return res.status(201).json({
            mensagem: "Conta da Direcção criada com sucesso.",
            utilizador: resultado.rows[0]
        });

    } catch (error) {
        await client.query("ROLLBACK");

        if (error.code === "23505") {
            return res.status(409).json({
                mensagem: "Este email já está registado."
            });
        }

        console.error("Erro ao criar conta da Direcção:", error.message);

        return res.status(500).json({
            mensagem: "Não foi possível criar a conta da Direcção."
        });

    } finally {
        client.release();
    }
});


 // Consultar utilizadores
router.get("/utilizadores", async (req, res) => {
    try {
        const resultado = await pool.query(`
            SELECT
                u.id_utilizador,
                u.nome,
                u.email,
                u.contacto,
                u.estado,
                u.data_criacao,
                p.nome AS perfil
            FROM utilizador u
            JOIN perfil p ON u.id_perfil = p.id_perfil
            ORDER BY u.data_criacao DESC
        `);

        return res.status(200).json({
            total: resultado.rowCount,
            utilizadores: resultado.rows
        });

    } catch (error) {
        console.error("Erro ao consultar utilizadores:", error.message);

        return res.status(500).json({
            mensagem: "Não foi possível consultar os utilizadores."
        });
    }
});


 // Desactivar utilizador
router.patch("/:id/desactivar", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: "Identificador inválido."
            });
        }

        // Impedir que o Coordenador desactive a própria conta
        if (id === req.session.utilizador.id) {
            return res.status(400).json({
                mensagem: "Não pode desactivar a sua própria conta."
            });
        }

        const resultado = await pool.query(
            `UPDATE utilizador
             SET estado = 'INACTIVO'
             WHERE id_utilizador = $1
             AND estado = 'ACTIVO'
             AND id_perfil <> (
                 SELECT id_perfil
                 FROM perfil
                 WHERE nome = 'COORDENADOR'
             )
             RETURNING id_utilizador, nome, email, estado`,
            [id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({
                mensagem: "Utilizador não encontrado, já inactivo ou não pode ser desactivado."
            });
        }

        return res.status(200).json({
            mensagem: "Utilizador desactivado com sucesso.",
            utilizador: resultado.rows[0]
        });

    } catch (error) {
        console.error("Erro ao desactivar utilizador:", error.message);

        return res.status(500).json({
            mensagem: "Não foi possível desactivar o utilizador."
        });
    }
});


 // Reactivar utilizador
router.patch("/:id/activar", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: "Identificador inválido."
            });
        }

        const resultado = await pool.query(
            `UPDATE utilizador
             SET estado = 'ACTIVO'
             WHERE id_utilizador = $1
             AND estado = 'INACTIVO'
             AND id_perfil <> (
                 SELECT id_perfil
                 FROM perfil
                 WHERE nome = 'COORDENADOR'
             )
             RETURNING id_utilizador, nome, email, estado`,
            [id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({
                mensagem: "Utilizador não encontrado ou não está inactivo."
            });
        }

        return res.status(200).json({
            mensagem: "Utilizador reactivado com sucesso.",
            utilizador: resultado.rows[0]
        });

    } catch (error) {
        console.error("Erro ao reactivar utilizador:", error.message);

        return res.status(500).json({
            mensagem: "Não foi possível reactivar o utilizador."
        });
    }
});


export default router;
