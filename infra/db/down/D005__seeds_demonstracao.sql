-- D005: rollback da V005 (limpa os seeds de demonstracao e reinicia sequences #50).

TRUNCATE TABLE
    solicitacoes_parceria,
    projetos_extensao,
    demandas,
    ies,
    escolas,
    subareas,
    cidades,
    estados,
    status_solicitacao,
    status_projeto,
    status_demanda,
    prioridades,
    tipos_atividade,
    areas_tematicas,
    dependencias_administrativas,
    tipos_escola
RESTART IDENTITY;
