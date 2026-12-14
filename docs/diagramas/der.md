# DER — Modelo de dados do Extensopédia (Protótipo Sprint 3)

> Revisão da issue **#47** (referência oficial da **Sprint 3 — fluxo Escola–IES sem autenticação**). O modelo completo anterior da issue #19 foi preservado em [der-historico.md](der-historico.md). Especificação completa de colunas e regras em [dicionario-de-dados.md](dicionario-de-dados.md).

## Escopo e decisões desta revisão

- **Sem login/autenticação:** foram removidas as tabelas `usuarios`, `perfis` e `tokens_redefinicao_senha`, bem como referências de autoria/atribuição (`cadastrada_por`, `criado_por`, `assumida_por`). A seleção de Escola ou IES na interface identifica apenas o vínculo de contexto da navegação.
- **Entidades centrais da Sprint 3:** `escolas`, `ies`, `demandas`, `projetos` e `solicitacoes_parceria`.
- **Derivação de vínculo na parceria:** `solicitacoes_parceria` referencia apenas `demanda_id` e `projeto_id`. A escola relacionada é obtida via `demandas.escola_id`, e a IES relacionada via `projetos.ies_id`.
- **Módulos adiados (fora do protótipo da Sprint 3):** `anexos_demanda`, `projeto_colaboradores`, `cronograma_atividades`, `itens_orcamento`, `candidaturas` (substituída por `solicitacoes_parceria`), `mensagens`, `reunioes`, `feedbacks`, `notificacoes`, `configuracoes` e `audit_log`.

## Convenções

- IDs: `bigint generated always as identity` (tabelas de domínio e `estados`: `smallint`; `cidades`: `int`).
- Datas com hora: `timestamptz` (armazenadas em `UTC`). Datas simples: `date`.
- Status: **tabelas de domínio** (`id`, `codigo`, `nome`, `ativo`) para evoluir sem alterar DDL.
- Auditoria temporal em entidades principais: `criado_em` e `atualizado_em` (`timestamptz NOT NULL DEFAULT now()`).
- Nomes de tabelas, colunas, constraints e índices em `snake_case`, sem acento.

## Mapeamento para as migrations da Sprint 3

| Grupo | Tabelas | Issue |
|---|---|---|
| Localidades e domínios | `estados`, `cidades`, `tipos_escola`, `dependencias_administrativas`, `areas_tematicas`, `subareas`, `tipos_atividade`, `prioridades`, `status_demanda`, `status_projeto`, `status_solicitacao` | #46 |
| Escolas e demandas | `escolas`, `demandas` | #48 |
| IES, projetos e solicitações | `ies`, `projetos`, `solicitacoes_parceria` | #49 |
| Dados de demonstração | Seeds fictícios de todas as entidades e domínios | #50 |

## Diagrama entidade-relacionamento

```mermaid
erDiagram
    ESTADOS ||--o{ CIDADES : possui
    CIDADES ||--o{ ESCOLAS : localiza
    CIDADES ||--o{ IES : localiza
    CIDADES |o--o{ DEMANDAS : executa_em

    TIPOS_ESCOLA ||--o{ ESCOLAS : classifica
    DEPENDENCIAS_ADMINISTRATIVAS ||--o{ ESCOLAS : classifica

    ESCOLAS ||--o{ DEMANDAS : registra
    STATUS_DEMANDA ||--o{ DEMANDAS : situa
    PRIORIDADES ||--o{ DEMANDAS : prioriza
    AREAS_TEMATICAS ||--o{ DEMANDAS : classifica
    TIPOS_ATIVIDADE ||--o{ DEMANDAS : classifica

    AREAS_TEMATICAS ||--o{ SUBAREAS : possui
    AREAS_TEMATICAS ||--o{ PROJETOS : classifica
    SUBAREAS |o--o{ PROJETOS : detalha
    IES ||--o{ PROJETOS : oferta
    STATUS_PROJETO ||--o{ PROJETOS : situa

    DEMANDAS ||--o{ SOLICITACOES_PARCERIA : origina
    PROJETOS ||--o{ SOLICITACOES_PARCERIA : vincula
    STATUS_SOLICITACAO ||--o{ SOLICITACOES_PARCERIA : situa

    ESTADOS {
        smallint id PK
        char2 sigla UK
        varchar nome
    }
    CIDADES {
        int id PK
        smallint estado_id FK
        varchar nome
        char7 codigo_ibge UK
    }
    ESCOLAS {
        bigint id PK
        varchar nome
        char8 inep UK
        varchar endereco
        int cidade_id FK
        varchar url_google_maps
        smallint tipo_escola_id FK
        smallint dependencia_id FK
        int numero_alunos
        varchar site
        varchar contato_email
        varchar contato_telefone
        timestamptz criado_em
        timestamptz atualizado_em
    }
    IES {
        bigint id PK
        varchar nome
        varchar sigla
        int cidade_id FK
        varchar endereco
        varchar site
        varchar contato_email
        varchar contato_telefone
        timestamptz criado_em
        timestamptz atualizado_em
    }
    DEMANDAS {
        bigint id PK
        bigint escola_id FK
        varchar titulo
        text descricao
        smallint area_id FK
        smallint tipo_atividade_id FK
        text recursos
        int cidade_id FK
        varchar publico_alvo
        int quantidade_publico
        smallint prioridade_id FK
        date data_limite
        varchar contato_nome
        varchar contato_email
        varchar contato_telefone
        smallint status_id FK
        timestamptz assumida_em
        timestamptz concluida_em
        timestamptz criado_em
        timestamptz atualizado_em
    }
    PROJETOS {
        bigint id PK
        bigint ies_id FK
        varchar titulo
        text resumo
        varchar coordenador_nome
        varchar coordenador_email
        varchar curso
        int carga_horaria
        int vagas
        boolean possui_vinculo_curricular
        varchar disciplina
        smallint area_id FK
        smallint subarea_id FK
        text justificativa
        text objetivos
        text metodologia
        text recursos
        date data_inicio
        date data_fim
        smallint status_id FK
        boolean destaque
        varchar imagem_url
        timestamptz publicado_em
        timestamptz criado_em
        timestamptz atualizado_em
    }
    SOLICITACOES_PARCERIA {
        bigint id PK
        bigint demanda_id FK
        bigint projeto_id FK
        varchar solicitante_tipo
        smallint status_id FK
        text observacao
        timestamptz respondida_em
        timestamptz criado_em
        timestamptz atualizado_em
    }
```

As tabelas de domínio (`tipos_escola`, `dependencias_administrativas`, `areas_tematicas`, `tipos_atividade`, `prioridades`, `status_demanda`, `status_projeto`, `status_solicitacao`) seguem o formato padrão: `id`, `codigo`, `nome`, `ativo`. `subareas` adiciona `area_id FK -> areas_tematicas`. Detalhes em [dicionario-de-dados.md](dicionario-de-dados.md).

## Máquinas de estado no protótipo

### Demanda

```mermaid
stateDiagram-v2
    [*] --> Pendente : demanda registrada pela escola
    Pendente --> EmAndamento : parceria aceita
    EmAndamento --> Concluida : atendimento encerrado
    Concluida --> [*]
```

### Projeto de extensão

```mermaid
stateDiagram-v2
    [*] --> Ativo : projeto ofertado pela IES
    Ativo --> Concluido : encerrado
    Ativo --> Inativo : pausado ou desativado
    Concluido --> [*]
    Inativo --> [*]
```

### Solicitação de parceria

```mermaid
stateDiagram-v2
    [*] --> Pendente : escola ou IES envia solicitação
    Pendente --> Aceita : contraparte aprova
    Pendente --> Recusada : contraparte recusa
    Pendente --> Cancelada : solicitante cancela
    Aceita --> [*]
    Recusada --> [*]
    Cancelada --> [*]
```

## Regras de integridade

| Regra | Onde | Como |
|---|---|---|
| UF válida e única | `estados.sigla` | `UNIQUE` + `CHECK (sigla ~ '^[A-Z]{2}$')` |
| Cidade única por estado | `cidades` | `UNIQUE (estado_id, nome)` |
| Código IBGE único de 7 dígitos (quando informado) | `cidades.codigo_ibge` | `UNIQUE` + `CHECK (codigo_ibge IS NULL OR codigo_ibge ~ '^[0-9]{7}$')` |
| INEP único de 8 dígitos | `escolas.inep` | `UNIQUE` + `CHECK (inep ~ '^[0-9]{8}$')` |
| Valores não negativos / positivos | `escolas.numero_alunos`, `demandas.quantidade_publico`, `projetos.carga_horaria`, `projetos.vagas` | `CHECK (numero_alunos >= 0)`, `CHECK (quantidade_publico > 0)`, `CHECK (carga_horaria > 0)`, `CHECK (vagas >= 0)` |
| Cronologia de demanda | `demandas` | `CHECK (concluida_em IS NULL OR assumida_em IS NULL OR concluida_em >= assumida_em)` |
| Cronologia de projeto | `projetos` | `CHECK (data_fim IS NULL OR data_inicio IS NULL OR data_fim >= data_inicio)` |
| Disciplina obrigatória com vínculo curricular | `projetos` | `CHECK (NOT possui_vinculo_curricular OR disciplina IS NOT NULL)` |
| Origem válida da solicitação | `solicitacoes_parceria.solicitante_tipo` | `CHECK (solicitante_tipo IN ('ESCOLA', 'IES'))` |
| Parceria única entre demanda e projeto | `solicitacoes_parceria` | `UNIQUE (demanda_id, projeto_id)` |
