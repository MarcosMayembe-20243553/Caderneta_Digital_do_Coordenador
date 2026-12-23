// Funções de validação sem acesso à base de dados (fáceis de testar).

export function validarDesignacao(valor) {
    if (typeof valor !== "string") {
        return { erro: "A designação é obrigatória." };
    }

    const designacao = valor.trim();

    if (designacao.length < 1 || designacao.length > 60) {
        return { erro: "A designação deve ter entre 1 e 60 caracteres." };
    }

    return { designacao };
}

export function validarId(valor) {
    const id = Number(valor);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
}

// Ano lectivo no formato 2026/2027 (o segundo ano é o seguinte ao primeiro)
export function validarAnoLectivo(valor) {
    const partes = typeof valor === "string"
        ? valor.trim().match(/^(\d{4})\/(\d{4})$/)
        : null;

    if (!partes || Number(partes[2]) !== Number(partes[1]) + 1) {
        return { erro: "O ano lectivo deve ter o formato 2026/2027." };
    }

    return { anoLectivo: `${partes[1]}/${partes[2]}` };
}

export function validarTurma(corpo) {
    const { designacao, erro: erroDesignacao } = validarDesignacao(corpo?.designacao);
    if (erroDesignacao) return { erro: erroDesignacao };

    const { anoLectivo, erro: erroAno } = validarAnoLectivo(corpo?.anoLectivo);
    if (erroAno) return { erro: erroAno };

    const idTurno = validarId(corpo?.idTurno);
    const idCurso = validarId(corpo?.idCurso);
    const idClasse = validarId(corpo?.idClasse);

    if (!idTurno || !idCurso || !idClasse) {
        return { erro: "Escolha o turno, o curso e a classe." };
    }

    return { dados: { designacao, anoLectivo, idTurno, idCurso, idClasse } };
}
