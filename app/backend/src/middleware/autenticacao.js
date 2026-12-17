
import { pool } from "../db.js";
import { temPermissao } from "../permissoes.js";

// Verificar se existe uma sessão autenticada
export async function requireAuth(req, res, next) {
    try {
        // 1. Verificar se existe utilizador na sessão
        if (!req.session?.utilizador?.id) {
            return res.status(401).json({
                mensagem: "É necessário iniciar sessão."
            });
        }

        // 2. Confirmar na base de dados se a conta continua activa
        const resultado = await pool.query(
            `SELECT
                u.id_utilizador,
                u.nome,
                u.email,
                u.estado,
                p.nome AS perfil
             FROM utilizador u
             JOIN perfil p ON u.id_perfil = p.id_perfil
             WHERE u.id_utilizador = $1`,
            [req.session.utilizador.id]
        );

        if (
            resultado.rowCount === 0 ||
            resultado.rows[0].estado !== "ACTIVO"
        ) {
            req.session.destroy(() => {});

            return res.status(401).json({
                mensagem: "A sua sessão não é válida ou a conta está inactiva."
            });
        }

        // 3. Actualizar os dados do utilizador na sessão
        const utilizador = resultado.rows[0];

        req.session.utilizador = {
            id: utilizador.id_utilizador,
            nome: utilizador.nome,
            perfil: utilizador.perfil
        };

        // 4. Permitir que o pedido continue
        next();

    } catch (error) {
        console.error("Erro na autenticação:", error.message);

        return res.status(500).json({
            mensagem: "Erro ao verificar a autenticação."
        });
    }
}

// Verificar se o utilizador possui o perfil exigido
export function requireProfile(...perfisPermitidos) {
    return (req, res, next) => {
        const perfil = req.session?.utilizador?.perfil;

        if (!perfisPermitidos.includes(perfil)) {
            return res.status(403).json({
                mensagem: "Não tem permissão para realizar esta operação."
            });
        }

        next();
    };
}

// Verificar se o perfil tem a permissão (usar depois de requireAuth)
export function requirePermissao(permissao) {
    return (req, res, next) => {
        if (!temPermissao(req.session?.utilizador?.perfil, permissao)) {
            return res.status(403).json({
                mensagem: "Não tem permissão para realizar esta operação."
            });
        }

        next();
    };
}
