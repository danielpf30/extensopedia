ALTER TABLE projetos_extensao
    ADD COLUMN metodologia text,
    ADD COLUMN equipe_responsavel text,
    ADD COLUMN recursos_disponiveis text;

CREATE TABLE interesses_projeto (
    id             bigint GENERATED ALWAYS AS IDENTITY,
    projeto_id     bigint NOT NULL,
    escola_id      bigint NOT NULL,
    status_codigo  varchar(20) NOT NULL DEFAULT 'PENDENTE',
    criado_em      timestamptz NOT NULL DEFAULT now(),
    atualizado_em  timestamptz NOT NULL DEFAULT now(),
    respondida_em  timestamptz,
    CONSTRAINT pk_interesses_projeto PRIMARY KEY (id),
    CONSTRAINT uk_interesses_projeto_escola UNIQUE (projeto_id, escola_id),
    CONSTRAINT chk_interesses_projeto_status CHECK (status_codigo IN ('PENDENTE', 'ACEITA', 'RECUSADA')),
    CONSTRAINT fk_interesses_projeto_projeto
        FOREIGN KEY (projeto_id) REFERENCES projetos_extensao (id) ON DELETE CASCADE,
    CONSTRAINT fk_interesses_projeto_escola
        FOREIGN KEY (escola_id) REFERENCES escolas (id) ON DELETE CASCADE
);

CREATE INDEX idx_interesses_projeto_status
    ON interesses_projeto (projeto_id, status_codigo, criado_em DESC);
