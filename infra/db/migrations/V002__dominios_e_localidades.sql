-- V002: tabelas de localidades e dominios usados pelo prototipo da Sprint 3 (#46).
-- Sem tabelas de usuarios, perfis ou autenticacao.
-- Seeds e valores iniciais ficam separados na issue #50.

-- 1. Localidades

CREATE TABLE estados (
    id    smallint    GENERATED ALWAYS AS IDENTITY,
    sigla char(2)     NOT NULL,
    nome  varchar(60) NOT NULL,
    CONSTRAINT pk_estados PRIMARY KEY (id),
    CONSTRAINT uk_estados_sigla UNIQUE (sigla),
    CONSTRAINT chk_estados_sigla CHECK (sigla ~ '^[A-Z]{2}$')
);

CREATE TABLE cidades (
    id          int          GENERATED ALWAYS AS IDENTITY,
    estado_id   smallint     NOT NULL,
    nome        varchar(120) NOT NULL,
    codigo_ibge char(7),
    CONSTRAINT pk_cidades PRIMARY KEY (id),
    CONSTRAINT fk_cidades_estado FOREIGN KEY (estado_id) REFERENCES estados (id),
    CONSTRAINT uk_cidades_estado_nome UNIQUE (estado_id, nome),
    CONSTRAINT uk_cidades_codigo_ibge UNIQUE (codigo_ibge),
    CONSTRAINT chk_cidades_codigo_ibge CHECK (codigo_ibge IS NULL OR codigo_ibge ~ '^[0-9]{7}$')
);

CREATE INDEX idx_cidades_estado_id ON cidades (estado_id);

-- 2. Dominios de classificacao e status

CREATE TABLE tipos_escola (
    id     smallint    GENERATED ALWAYS AS IDENTITY,
    codigo varchar(40) NOT NULL,
    nome   varchar(80) NOT NULL,
    ativo  boolean     NOT NULL DEFAULT true,
    CONSTRAINT pk_tipos_escola PRIMARY KEY (id),
    CONSTRAINT uk_tipos_escola_codigo UNIQUE (codigo)
);

CREATE TABLE dependencias_administrativas (
    id     smallint    GENERATED ALWAYS AS IDENTITY,
    codigo varchar(40) NOT NULL,
    nome   varchar(80) NOT NULL,
    ativo  boolean     NOT NULL DEFAULT true,
    CONSTRAINT pk_dependencias_administrativas PRIMARY KEY (id),
    CONSTRAINT uk_dependencias_administrativas_codigo UNIQUE (codigo)
);

CREATE TABLE areas_tematicas (
    id     smallint    GENERATED ALWAYS AS IDENTITY,
    codigo varchar(40) NOT NULL,
    nome   varchar(80) NOT NULL,
    ativo  boolean     NOT NULL DEFAULT true,
    CONSTRAINT pk_areas_tematicas PRIMARY KEY (id),
    CONSTRAINT uk_areas_tematicas_codigo UNIQUE (codigo)
);

CREATE TABLE subareas (
    id      smallint    GENERATED ALWAYS AS IDENTITY,
    area_id smallint    NOT NULL,
    codigo  varchar(40) NOT NULL,
    nome    varchar(80) NOT NULL,
    ativo   boolean     NOT NULL DEFAULT true,
    CONSTRAINT pk_subareas PRIMARY KEY (id),
    CONSTRAINT fk_subareas_area FOREIGN KEY (area_id) REFERENCES areas_tematicas (id),
    CONSTRAINT uk_subareas_area_codigo UNIQUE (area_id, codigo)
);

CREATE INDEX idx_subareas_area_id ON subareas (area_id);

CREATE TABLE tipos_atividade (
    id     smallint    GENERATED ALWAYS AS IDENTITY,
    codigo varchar(40) NOT NULL,
    nome   varchar(80) NOT NULL,
    ativo  boolean     NOT NULL DEFAULT true,
    CONSTRAINT pk_tipos_atividade PRIMARY KEY (id),
    CONSTRAINT uk_tipos_atividade_codigo UNIQUE (codigo)
);

CREATE TABLE prioridades (
    id     smallint    GENERATED ALWAYS AS IDENTITY,
    codigo varchar(40) NOT NULL,
    nome   varchar(80) NOT NULL,
    ativo  boolean     NOT NULL DEFAULT true,
    CONSTRAINT pk_prioridades PRIMARY KEY (id),
    CONSTRAINT uk_prioridades_codigo UNIQUE (codigo)
);

CREATE TABLE status_demanda (
    id     smallint    GENERATED ALWAYS AS IDENTITY,
    codigo varchar(40) NOT NULL,
    nome   varchar(80) NOT NULL,
    ativo  boolean     NOT NULL DEFAULT true,
    CONSTRAINT pk_status_demanda PRIMARY KEY (id),
    CONSTRAINT uk_status_demanda_codigo UNIQUE (codigo)
);

CREATE TABLE status_projeto (
    id     smallint    GENERATED ALWAYS AS IDENTITY,
    codigo varchar(40) NOT NULL,
    nome   varchar(80) NOT NULL,
    ativo  boolean     NOT NULL DEFAULT true,
    CONSTRAINT pk_status_projeto PRIMARY KEY (id),
    CONSTRAINT uk_status_projeto_codigo UNIQUE (codigo)
);

CREATE TABLE status_solicitacao (
    id     smallint    GENERATED ALWAYS AS IDENTITY,
    codigo varchar(40) NOT NULL,
    nome   varchar(80) NOT NULL,
    ativo  boolean     NOT NULL DEFAULT true,
    CONSTRAINT pk_status_solicitacao PRIMARY KEY (id),
    CONSTRAINT uk_status_solicitacao_codigo UNIQUE (codigo)
);
