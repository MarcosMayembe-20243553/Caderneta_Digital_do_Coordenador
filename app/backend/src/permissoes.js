// O que cada perfil pode fazer. Quem não está na lista não tem acesso.
export const PERMISSOES = Object.freeze({
    COORDENADOR: Object.freeze([
        "utilizadores:gerir",
        "turmas:ver",
        "turmas:gerir",
        "alunos:ver",
        "alunos:gerir"
    ]),
    DIRECCAO: Object.freeze(["turmas:ver"]),
    PROFESSOR: Object.freeze(["turmas:ver"])
});

export function permissoesDe(perfil) {
    return Object.hasOwn(PERMISSOES, perfil) ? PERMISSOES[perfil] : [];
}

export function temPermissao(perfil, permissao) {
    return permissoesDe(perfil).includes(permissao);
}
