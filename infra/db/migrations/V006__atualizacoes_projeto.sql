CREATE TABLE atualizacoes_projeto (
    id          bigint       GENERATED ALWAYS AS IDENTITY,
    projeto_id  bigint       NOT NULL,
    autor_nome  varchar(120) NOT NULL,
    texto       text         NOT NULL,
    imagem_id   uuid         UNIQUE,
    imagem_tipo varchar(32),
    criado_em   timestamptz  NOT NULL DEFAULT now(),
    CONSTRAINT pk_atualizacoes_projeto PRIMARY KEY (id),
    CONSTRAINT chk_atualizacoes_projeto_texto CHECK (length(trim(texto)) BETWEEN 1 AND 2000),
    CONSTRAINT chk_atualizacoes_projeto_imagem CHECK (
        (imagem_id IS NULL AND imagem_tipo IS NULL)
        OR (imagem_id IS NOT NULL AND imagem_tipo IN ('image/png', 'image/jpeg'))
    ),
    CONSTRAINT fk_atualizacoes_projeto_projeto
        FOREIGN KEY (projeto_id) REFERENCES projetos_extensao (id) ON DELETE CASCADE
);

CREATE INDEX idx_atualizacoes_projeto_feed
    ON atualizacoes_projeto (projeto_id, criado_em DESC);
