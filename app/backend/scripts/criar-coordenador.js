
import prompts from "prompts";
import bcrypt from "bcryptjs";
import { pool } from "../src/db.js";

async function criarCoordenador() {
    try {
        // 1. Verificar se já existe um Coordenador
        const coordenadorExistente = await pool.query(`
            SELECT id_utilizador
            FROM utilizador
            WHERE id_perfil = (
                SELECT id_perfil
                FROM perfil
                WHERE nome = 'COORDENADOR'
            )
        `);

        if (coordenadorExistente.rowCount > 0) {
            console.log("Já existe uma conta de Coordenador.");
            return;
        }

        // 2. Pedir os dados do Coordenador
        const respostas = await prompts([
            {
                type: "text",
                name: "nome",
                message: "Nome completo:",
                validate: valor =>
                    valor.trim().length >= 3
                        ? true
                        : "Introduza um nome válido."
            },
            {
                type: "text",
                name: "email",
                message: "Email:",
                validate: valor =>
                    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim())
                        ? true
                        : "Introduza um email válido."
            },
            {
                type: "text",
                name: "contacto",
                message: "Contacto telefónico:",
                validate: valor =>
                    valor.trim().length >= 6
                        ? true
                        : "Introduza um contacto válido."
            },
            {
                type: "password",
                name: "palavraPasse",
                message: "Palavra-passe:",
                validate: valor =>
                    valor.length >= 8
                        ? true
                        : "A palavra-passe deve ter pelo menos 8 caracteres."
            },
            {
                type: "password",
                name: "confirmacao",
                message: "Confirme a palavra-passe:"
            }
        ]);

        // 3. Verificar se o utilizador cancelou
        if (
            !respostas.nome ||
            !respostas.email ||
            !respostas.contacto ||
            !respostas.palavraPasse ||
            !respostas.confirmacao
        ) {
            console.log("Operação cancelada ou dados incompletos.");
            return;
        }

        // 4. Confirmar as palavras-passe
        if (respostas.palavraPasse !== respostas.confirmacao) {
            console.log("As palavras-passe não coincidem.");
            return;
        }

        // 5. Gerar o hash da palavra-passe
        const hash = await bcrypt.hash(respostas.palavraPasse, 12);

        // 6. Obter o ID do perfil Coordenador
        const perfil = await pool.query(`
            SELECT id_perfil
            FROM perfil
            WHERE nome = 'COORDENADOR'
        `);

        if (perfil.rowCount === 0) {
            throw new Error("Perfil COORDENADOR não encontrado.");
        }

        // 7. Criar a conta
        await pool.query(
            `INSERT INTO utilizador
                (nome, email, contacto, palavra_passe, id_perfil, estado)
             VALUES ($1, LOWER($2), $3, $4, $5, 'ACTIVO')`,
            [
                respostas.nome.trim(),
                respostas.email.trim(),
                respostas.contacto.trim(),
                hash,
                perfil.rows[0].id_perfil
            ]
        );

        console.log("Conta do Coordenador criada com sucesso!");

    } catch (error) {
        console.error("Erro ao criar Coordenador:", error.message);
    } finally {
        await pool.end();
    }
}

criarCoordenador();
