
import coordenadorRoutes from "./routes/coordenador.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";

import { pool } from "./db.js";
import authRoutes from "./routes/auth.js";
import turmaRoutes from "./routes/turmas.js";
import alunoRoutes from "./routes/alunos.js";
import { turnoRoutes, cursoRoutes, classeRoutes } from "./routes/catalogos.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configuração do CORS
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
}));

app.use(express.json());

// Configuração do armazenamento das sessões no PostgreSQL
const PgSession = connectPgSimple(session);

app.use(session({
    store: new PgSession({
        pool,
        createTableIfMissing: true,
        ttl: 8 * 60 * 60
    }),
    name: "caderneta.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax"
    }
}));

// Rotas de autenticação
app.use("/auth", authRoutes);
app.use("/coordenador", coordenadorRoutes);
app.use("/turnos", turnoRoutes);
app.use("/cursos", cursoRoutes);
app.use("/classes", classeRoutes);
app.use("/turmas", turmaRoutes);
app.use("/alunos", alunoRoutes);

// Rota principal
app.get("/", (req, res) => {
    res.json({
        message: "API da Caderneta Digital a funcionar!"
    });
});

// Verificar ligação à base de dados
app.get("/db-check", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT NOW() AS data, current_database() AS database"
        );

        res.json({
            message: "Ligação à base de dados estabelecida!",
            data: result.rows[0]
        });
    } catch (error) {
        console.error("Erro na base de dados:", error.message);

        res.status(500).json({
            message: "Não foi possível ligar à base de dados."
        });
    }
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor a funcionar na porta ${PORT}`);
});
