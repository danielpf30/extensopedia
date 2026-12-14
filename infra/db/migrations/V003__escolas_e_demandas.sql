-- V003: tabelas de escolas e demandas do prototipo da Sprint 3 (#48).
-- Sem tabelas de usuarios, perfis ou anexos_demanda (adiados).
-- Seeds e dados de demonstracao ficam separados na issue #50.

CREATE TABLE escolas (
    id               bigint       GENERATED ALWAYS AS IDENTITY,
    nome             varchar(200) NOT NULL,
    inep             char(8)      NOT NULL,
    endereco         varchar(255) NOT NULL,
    cidade_id        int          NOT NULL,
    url_google_maps  varchar(500),
    tipo_escola_id   smallint     NOT NULL,
    dependencia_id   smallint     NOT NULL,
    numero_alunos    int          NOT NULL,
    site             varchar(255),
    contato_email    varchar(254) NOT NULL,
    contato_telefone varchar(20),
    criado_em        timestamptz  NOT NULL DEFAULT now(),
    atualizado_em    timestamptz  NOT NULL DEFAULT now(),
    CONSTRAINT pk_escolas PRIMARY KEY (id),
    CONSTRAINT uk_escolas_inep UNIQUE (inep),
    CONSTRAINT chk_escolas_inep CHECK (inep ~ '^[0-9]{8}$'),
    CONSTRAINT chk_escolas_numero_alunos CHECK (numero_alunos >= 0),
    CONSTRAINT fk_escolas_cidade FOREIGN KEY (cidade_id) REFERENCES cidades (id),
    CONSTRAINT fk_escolas_tipo_escola FOREIGN KEY (tipo_escola_id) REFERENCES tipos_escola (id),
    CONSTRAINT fk_escolas_dependencia FOREIGN KEY (dependencia_id) REFERENCES dependencias_administrativas (id)
);

CREATE INDEX idx_escolas_cidade_id ON escolas (cidade_id);
CREATE INDEX idx_escolas_tipo_escola_id ON escolas (tipo_escola_id);
CREATE INDEX idx_escolas_dependencia_id ON escolas (dependencia_id);

CREATE TABLE demandas (
    id                 bigint       GENERATED ALWAYS AS IDENTITY,
    escola_id          bigint       NOT NULL,
    titulo             varchar(200) NOT NULL,
    descricao          text         NOT NULL,
    area_id            smallint     NOT NULL,
    tipo_atividade_id  smallint     NOT NULL,
    recursos           text,
    cidade_id          int,
    publico_alvo       varchar(200) NOT NULL,
    quantidade_publico int          NOT NULL,
    prioridade_id      smallint     NOT NULL,
    data_limite        date,
    contato_nome       varchar(150) NOT NULL,
    contato_email      varchar(254) NOT NULL,
    contato_telefone   varchar(20),
    status_id          smallint     NOT NULL,
    assumida_em        timestamptz,
    concluida_em       timestamptz,
    criado_em          timestamptz  NOT NULL DEFAULT now(),
    atualizado_em      timestamptz  NOT NULL DEFAULT now(),
    CONSTRAINT pk_demandas PRIMARY KEY (id),
    CONSTRAINT chk_demandas_quantidade_publico CHECK (quantidade_publico > 0),
    CONSTRAINT chk_demandas_cronologia CHECK (concluida_em IS NULL OR assumida_em IS NULL OR concluida_em >= assumida_em),
    CONSTRAINT fk_demandas_escola FOREIGN KEY (escola_id) REFERENCES escolas (id),
    CONSTRAINT fk_demandas_area FOREIGN KEY (area_id) REFERENCES areas_tematicas (id),
    CONSTRAINT fk_demandas_tipo_atividade FOREIGN KEY (tipo_atividade_id) REFERENCES tipos_atividade (id),
    CONSTRAINT fk_demandas_cidade FOREIGN KEY (cidade_id) REFERENCES cidades (id),
    CONSTRAINT fk_demandas_prioridade FOREIGN KEY (prioridade_id) REFERENCES prioridades (id),
    CONSTRAINT fk_demandas_status FOREIGN KEY (status_id) REFERENCES status_demanda (id)
);

CREATE INDEX idx_demandas_escola_id ON demandas (escola_id);
CREATE INDEX idx_demandas_area_id ON demandas (area_id);
CREATE INDEX idx_demandas_tipo_atividade_id ON demandas (tipo_atividade_id);
CREATE INDEX idx_demandas_cidade_id ON demandas (cidade_id);
CREATE INDEX idx_demandas_prioridade_id ON demandas (prioridade_id);
CREATE INDEX idx_demandas_status_id ON demandas (status_id);
