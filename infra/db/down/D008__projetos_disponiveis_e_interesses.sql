DROP TABLE IF EXISTS interesses_projeto;

ALTER TABLE projetos_extensao
    DROP COLUMN IF EXISTS recursos_disponiveis,
    DROP COLUMN IF EXISTS equipe_responsavel,
    DROP COLUMN IF EXISTS metodologia;
