
import express from "express";
import bcrypt from "bcryptjs";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/autenticacao.js";
import { permissoesDe } from "../permissoes.js";

const router = express.Router();

router.post("/registo", async (req, res) => {
    try {
        const {
            nome,
            email,
            contacto,
            palavraPasse,
            confirmacao
        } = req.body;

        // 1. Validar os campos obrigatórios
        if (
            !nome ||
            !email ||
            !contacto ||
            !palavraPasse ||
            !confirmacao
        ) {
            return res.status(400).json({
                mensagem: "Todos os campos são obrigatórios."
            });
        }

        // 2. Normalizar os dados
        const nomeNormalizado = nome.trim();
        const emailNormalizado = email.trim().toLowerCase();
        const contactoNormalizado = contacto.trim();

        // 3. Validar o nome
        if (nomeNormalizado.length < 3) {
            return res.status(400).json({
                mensagem: "O nome deve ter pelo menos 3 caracteres."
            });
        }

        // 4. Validar o email
        const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formatoEmail.test(emailNormalizado)) {
            return res.status(400).json({
                mensagem: "Introduza um email válido."
            });
        }

        // 5. Validar a palavra-passe
        if (palavraPasse.length < 8) {
            return res.status(400).json({
                mensagem: "A palavra-passe deve ter pelo menos 8 caracteres."
            });
        }

        // 6. Confirmar a palavra-passe
        if (palavraPasse !== confirmacao) {
            return res.status(400).json({
                mensagem: "As palavras-passe não coincidem."
            });
        }

        // 7. Gerar o hash da palavra-passe
        const hash = await bcrypt.hash(palavraPasse, 12);

        // 8. Procurar o perfil PROFESSOR
        const perfil = await pool.query(
            `SELECT id_perfil
             FROM perfil
             WHERE nome = 'PROFESSOR'`
        );

        if (perfil.rowCount === 0) {
            return res.status(500).json({
                mensagem: "Perfil de professor não encontrado."
            });
        }

        // 9. Criar a conta como PENDENTE
        await pool.query(
            `INSERT INTO utilizador
                (nome, email, contacto, palavra_passe, id_perfil, estado)
             VALUES ($1, $2, $3, $4, $5, 'PENDENTE')`,
            [
                nomeNormalizado,
                emailNormalizado,
                contactoNormalizado,
                hash,
                perfil.rows[0].id_perfil
            ]
        );

        // 10. Informar que o pedido foi recebido
        return res.status(201).json({
            mensagem: "Pedido de registo enviado. Aguarde a aprovação do Coordenador."
        });

    } catch (error) {
        // Email já utilizado
        if (error.code === "23505") {
            return res.status(409).json({
                mensagem: "Este email já está registado."
            });
        }

        console.error("Erro no registo:", error.message);

        return res.status(500).json({
            mensagem: "Ocorreu um erro ao realizar o registo."
        });
    }
});


router.post("/login", async (req, res) => {
    try {
        const { email, palavraPasse } = req.body;

        // 1. Validar os campos
        if (
            typeof email !== "string" ||
            typeof palavraPasse !== "string" ||
            !email.trim() ||
            !palavraPasse
        ) {
            return res.status(400).json({
                mensagem: "Email e palavra-passe são obrigatórios."
            });
        }

        // 2. Procurar o utilizador
        const resultado = await pool.query(
            `SELECT
                u.id_utilizador,
                u.nome,
                u.email,
                u.palavra_passe,
                u.estado,
                p.nome AS perfil
             FROM utilizador u
             JOIN perfil p ON u.id_perfil = p.id_perfil
             WHERE LOWER(u.email) = LOWER($1)`,
            [email.trim()]
        );

        if (resultado.rowCount === 0) {
            return res.status(401).json({
                mensagem: "Email ou palavra-passe incorrectos."
            });
        }

        const utilizador = resultado.rows[0];

        // 3. Comparar a palavra-passe com o hash guardado
        const senhaValida = await bcrypt.compare(
            palavraPasse,
            utilizador.palavra_passe
        );

        if (!senhaValida) {
            return res.status(401).json({
                mensagem: "Email ou palavra-passe incorrectos."
            });
        }

        // 4. Verificar se a conta está activa
        if (utilizador.estado === "PENDENTE") {
            return res.status(403).json({
                mensagem: "A sua conta ainda aguarda aprovação do Coordenador."
            });
        }

        if (utilizador.estado !== "ACTIVO") {
            return res.status(403).json({
                mensagem: "Esta conta não está activa."
            });
        }

        // 5. Renovar o identificador da sessão
        await new Promise((resolve, reject) => {
            req.session.regenerate(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        // 6. Guardar os dados essenciais na sessão
        req.session.utilizador = {
            id: utilizador.id_utilizador,
            nome: utilizador.nome,
            perfil: utilizador.perfil
        };

        // 7. Garantir que a sessão foi guardada
        await new Promise((resolve, reject) => {
            req.session.save(error => {
                if (error) reject(error);
                else resolve();
            });
        });

const destinos = {
    COORDENADOR: "/coordenador",
    PROFESSOR: "/professor",
    DIRECCAO: "/direccao"
};

const redirecionarPara = destinos[utilizador.perfil];

if (!redirecionarPara) {
    return res.status(403).json({
        mensagem: "Perfil de utilizador sem destino definido."
    });
}

return res.status(200).json({
    mensagem: "Login realizado com sucesso.",
    redirecionarPara,
    utilizador: {
        id: utilizador.id_utilizador,
        nome: utilizador.nome,
        email: utilizador.email,
        perfil: utilizador.perfil
    }
});

    } catch (error) {
        console.error("Erro no login:", error.message);

        return res.status(500).json({
            mensagem: "Ocorreu um erro ao iniciar sessão."
        });
    }
});

// Terminar sessão
router.post("/logout", async (req, res) => {
    try {
        await new Promise((resolve, reject) => {
            req.session.destroy(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        res.clearCookie("caderneta.sid");

        return res.status(200).json({
            mensagem: "Sessão terminada com sucesso."
        });

    } catch (error) {
        console.error("Erro no logout:", error.message);

        return res.status(500).json({
            mensagem: "Não foi possível terminar a sessão."
        });
    }
});
router.get("/me", requireAuth, (req, res) => {
    return res.status(200).json({
        utilizador: req.session.utilizador,
        permissoes: permissoesDe(req.session.utilizador.perfil)
    });
});
export default router;
