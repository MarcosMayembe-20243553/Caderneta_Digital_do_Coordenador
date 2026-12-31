import { validarId } from "./validacao.js";

const texto = (v) => (typeof v === "string" ? v.trim() : "");
const nomeValido = (v) => v.length >= 3 && v.length <= 120;

export function validarAluno(corpo) {
    const numeroProcesso = texto(corpo?.numeroProcesso);
    const nome = texto(corpo?.nome);
    const dataNascimento = texto(corpo?.dataNascimento);

    if (!/^[A-Za-z0-9/-]{1,20}$/.test(numeroProcesso)) {
        return { erro: "O número de processo é obrigatório (até 20 letras, números, / ou -)." };
    }
    if (!nomeValido(nome)) return { erro: "O nome do aluno deve ter entre 3 e 120 caracteres." };

    // A comparação com toISOString rejeita datas inexistentes, como 2010-02-30
    const data = new Date(`${dataNascimento}T00:00:00Z`);
    if (
        Number.isNaN(data.getTime()) ||
        data.toISOString().slice(0, 10) !== dataNascimento ||
        data > new Date() ||
        data.getUTCFullYear() < 1900
    ) {
        return { erro: "Indique uma data de nascimento válida." };
    }

    let idTurma = null;
    if (corpo.idTurma) {
        idTurma = validarId(corpo.idTurma);
        if (!idTurma) return { erro: "A turma escolhida não é válida." };
    }

    const lista = corpo.encarregados ?? [];
    if (!Array.isArray(lista) || lista.length > 2) {
        return { erro: "Cada aluno pode ter no máximo dois encarregados." };
    }

    const encarregados = [];
    for (const item of lista) {
        const e = {
            nome: texto(item?.nome),
            telefone: texto(item?.telefone),
            email: texto(item?.email).toLowerCase() || null
        };
        if (!nomeValido(e.nome)) return { erro: "O nome do encarregado deve ter entre 3 e 120 caracteres." };
        if (!/^\+?[0-9 ]{9,19}$/.test(e.telefone)) {
            return { erro: "O telefone do encarregado deve ter pelo menos 9 dígitos." };
        }
        if (e.email && (e.email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.email))) {
            return { erro: "O email do encarregado não é válido." };
        }
        if (encarregados.some((o) => o.nome.toLowerCase() === e.nome.toLowerCase() && o.telefone === e.telefone)) {
            return { erro: "Indicou o mesmo encarregado duas vezes." };
        }
        encarregados.push(e);
    }

    return { dados: { numeroProcesso, nome, dataNascimento, idTurma, encarregados } };
}
