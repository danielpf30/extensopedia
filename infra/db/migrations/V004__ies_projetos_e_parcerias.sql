-- V004: tabelas de IES, projetos de extensao e solicitacoes de parceria do prototipo da Sprint 3 (#49).
-- Alinhada as entidades JPA do backend (#51, #53, #54) e ao DER da Sprint 3.
-- A escola relacionada a uma solicitacao e obtida por demandas.escola_id, e a IES por projetos_extensao.ies_id.
-- Seeds e dados de demonstracao ficam separados na issue #50.

CREATE TABLE ies (
    id               bigint       GENERATED ALWAYS AS IDENTITY,
    nome             varchar(200) NOT NULL,
    sigla            varchar(30),
    cidade_id        int          NOT NULL,
    endereco         varchar(255),
    site             varchar(255),
    contato_email    varchar(254) NOT NULL,
    contato_telefone varchar(20),
    criado_em        timestamptz  NOT NULL DEFAULT now(),
    atualizado_em    timestamptz  NOT NULL DEFAULT now(),
    CONSTRAINT pk_ies PRIMARY KEY (id),
    CONSTRAINT fk_ies_cidade FOREIGN KEY (cidade_id) REFERENCES cidades (id)
);

CREATE INDEX idx_ies_cidade_id ON ies (cidade_id);

CREATE TABLE projetos_extensao (
    id                   bigint       GENERATED ALWAYS AS IDENTITY,
    ies_id               bigint       NOT NULL,
    titulo               varchar(200) NOT NULL,
    descricao            text         NOT NULL,
    area_id              smallint     NOT NULL,
    tipo_atividade_id    smallint     NOT NULL,
    objetivos            text,
    publico_alvo         varchar(200),
    vagas_escolas        int,
    cidade_id            int,
    data_inicio          date,
    data_fim             date,
    coordenador_nome     varchar(150) NOT NULL,
    coordenador_email    varchar(254),
    coordenador_telefone varchar(20),
    status_id            smallint     NOT NULL,
    criado_em            timestamptz  NOT NULL DEFAULT now(),
    atualizado_em        timestamptz  NOT NULL DEFAULT now(),
    CONSTRAINT pk_projetos_extensao PRIMARY KEY (id),
    CONSTRAINT chk_projetos_extensao_vagas_escolas CHECK (vagas_escolas IS NULL OR vagas_escolas > 0),
    CONSTRAINT chk_projetos_extensao_cronologia CHECK (data_fim IS NULL OR data_inicio IS NULL OR data_fim >= data_inicio),
    CONSTRAINT fk_projetos_extensao_ies FOREIGN KEY (ies_id) REFERENCES ies (id),
    CONSTRAINT fk_projetos_extensao_area FOREIGN KEY (area_id) REFERENCES areas_tematicas (id),
    CONSTRAINT fk_projetos_extensao_tipo_atividade FOREIGN KEY (tipo_atividade_id) REFERENCES tipos_atividade (id),
    CONSTRAINT fk_projetos_extensao_cidade FOREIGN KEY (cidade_id) REFERENCES cidades (id),
    CONSTRAINT fk_projetos_extensao_status FOREIGN KEY (status_id) REFERENCES status_projeto (id)
);

CREATE INDEX idx_projetos_extensao_ies_id ON projetos_extensao (ies_id);
CREATE INDEX idx_projetos_extensao_area_id ON projetos_extensao (area_id);
CREATE INDEX idx_projetos_extensao_tipo_atividade_id ON projetos_extensao (tipo_atividade_id);
CREATE INDEX idx_projetos_extensao_cidade_id ON projetos_extensao (cidade_id);
CREATE INDEX idx_projetos_extensao_status_id ON projetos_extensao (status_id);

CREATE TABLE solicitacoes_parceria (
    id            bigint      GENERATED ALWAYS AS IDENTITY,
    projeto_id    bigint      NOT NULL,
    demanda_id    bigint      NOT NULL,
    mensagem      text,
    status_id     smallint    NOT NULL,
    respondida_em timestamptz,
    criado_em     timestamptz NOT NULL DEFAULT now(),
    atualizado_em timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_solicitacoes_parceria PRIMARY KEY (id),
    CONSTRAINT uk_solicitacoes_parceria_projeto_demanda UNIQUE (projeto_id, demanda_id),
    CONSTRAINT fk_solicitacoes_parceria_projeto FOREIGN KEY (projeto_id) REFERENCES projetos_extensao (id),
    CONSTRAINT fk_solicitacoes_parceria_demanda FOREIGN KEY (demanda_id) REFERENCES demandas (id),
    CONSTRAINT fk_solicitacoes_parceria_status FOREIGN KEY (status_id) REFERENCES status_solicitacao (id)
);

CREATE INDEX idx_solicitacoes_parceria_projeto_id ON solicitacoes_parceria (projeto_id);
CREATE INDEX idx_solicitacoes_parceria_demanda_id ON solicitacoes_parceria (demanda_id);
CREATE INDEX idx_solicitacoes_parceria_status_id ON solicitacoes_parceria (status_id);
