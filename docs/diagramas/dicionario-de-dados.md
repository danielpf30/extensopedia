# Dicionário de dados — Extensopédia (Protótipo Sprint 3)

> Revisão da issue **#47** (referência oficial da **Sprint 3**). O dicionário completo anterior da issue #19 foi preservado em [dicionario-de-dados-historico.md](dicionario-de-dados-historico.md). Diagrama em [der.md](der.md).
> Coluna **Nulo?**: `N` = obrigatório (`NOT NULL`), `S` = opcional.
> Todas as entidades principais (`escolas`, `ies`, `demandas`, `projetos`, `solicitacoes_parceria`) possuem `criado_em timestamptz NOT NULL DEFAULT now()` e `atualizado_em timestamptz NOT NULL DEFAULT now()`.

## 1. Tabelas de domínio (#46)

Formato comum: `id smallint GENERATED ALWAYS AS IDENTITY PRIMARY KEY`, `codigo varchar(40) UNIQUE NOT NULL`, `nome varchar(80) NOT NULL`, `ativo boolean NOT NULL DEFAULT true`.

| Tabela | Códigos iniciais sugeridos (seeds #50) | Uso no protótipo |
|---|---|---|
| `tipos_escola` | `EDUCACAO_INFANTIL`, `ENSINO_FUNDAMENTAL`, `ENSINO_MEDIO`, `FUNDAMENTAL_MEDIO`, `EJA` | Classificação de `escolas` |
| `dependencias_administrativas` | `MUNICIPAL`, `ESTADUAL`, `FEDERAL` | Classificação de `escolas` |
| `areas_tematicas` | `EDUCACAO`, `TECNOLOGIA`, `SAUDE`, `CULTURA`, `MEIO_AMBIENTE`, `DIREITOS_HUMANOS` | Classificação de `demandas` e `projetos` |
| `tipos_atividade` | `OFICINA`, `CURSO_CAPACITACAO`, `PALESTRA`, `ASSESSORIA_PEDAGOGICA`, `PROJETO_CONTINUO` | Formato da demanda escolar |
| `prioridades` | `BAIXA`, `MEDIA`, `ALTA`, `URGENTE` | Prioridade de `demandas` |
| `status_demanda` | `PENDENTE`, `EM_ANDAMENTO`, `CONCLUIDA` | Ciclo de vida de `demandas` |
| `status_projeto` | `ATIVO`, `CONCLUIDO`, `INATIVO` | Ciclo de vida de `projetos` |
| `status_solicitacao` | `PENDENTE`, `ACEITA`, `RECUSADA`, `CANCELADA` | Ciclo de vida de `solicitacoes_parceria` |

### subareas

Segue o formato comum, adicionando vínculo à área temática:

| Coluna | Tipo | Nulo? | Descrição / regra |
|---|---|---|---|
| id | smallint | N | PK identity |
| area_id | smallint | N | FK -> `areas_tematicas(id)` |
| codigo | varchar(40) | N | Código único dentro da área (`UNIQUE (area_id, codigo)`) |
| nome | varchar(80) | N | Nome exibido na interface |
| ativo | boolean | N | `DEFAULT true` |

## 2. Localidades (#46)

### estados

| Coluna | Tipo | Nulo? | Descrição / regra |
|---|---|---|---|
| id | smallint | N | PK identity |
| sigla | char(2) | N | UF em maiúsculas. `UNIQUE`, `CHECK (sigla ~ '^[A-Z]{2}$')` |
| nome | varchar(60) | N | Nome do estado |

### cidades

| Coluna | Tipo | Nulo? | Descrição / regra |
|---|---|---|---|
| id | int | N | PK identity |
| estado_id | smallint | N | FK -> `estados(id)` |
| nome | varchar(120) | N | Nome da cidade. `UNIQUE (estado_id, nome)` |
| codigo_ibge | char(7) | S | `UNIQUE`, `CHECK (codigo_ibge IS NULL OR codigo_ibge ~ '^[0-9]{7}$')` |

## 3. Escolas e Demandas (#48)

### escolas

| Coluna | Tipo | Nulo? | Descrição / regra |
|---|---|---|---|
| id | bigint | N | PK identity |
| nome | varchar(200) | N | Nome da escola |
| inep | char(8) | N | Código INEP. `UNIQUE`, `CHECK (inep ~ '^[0-9]{8}$')` |
| endereco | varchar(255) | N | Logradouro, número, bairro |
| cidade_id | int | N | FK -> `cidades(id)` (estado obtido via cidade) |
| url_google_maps | varchar(500) | S | Link opcional no Google Maps |
| tipo_escola_id | smallint | N | FK -> `tipos_escola(id)` |
| dependencia_id | smallint | N | FK -> `dependencias_administrativas(id)` |
| numero_alunos | int | N | `CHECK (numero_alunos >= 0)` |
| site | varchar(255) | S | Site institucional opcional |
| contato_email | varchar(254) | N | E-mail de contato institucional |
| contato_telefone | varchar(20) | S | Telefone institucional |
| criado_em | timestamptz | N | `DEFAULT now()` |
| atualizado_em | timestamptz | N | `DEFAULT now()` |

### demandas

| Coluna | Tipo | Nulo? | Descrição / regra |
|---|---|---|---|
| id | bigint | N | PK identity (identificador da demanda) |
| escola_id | bigint | N | FK -> `escolas(id)` |
| titulo | varchar(200) | N | Título resumido exibido nas listagens |
| descricao | text | N | Descrição detalhada da demanda |
| area_id | smallint | N | FK -> `areas_tematicas(id)` |
| tipo_atividade_id | smallint | N | FK -> `tipos_atividade(id)` |
| recursos | text | S | Recursos disponíveis ou necessários |
| cidade_id | int | S | FK -> `cidades(id)`. Local de execução, se diferente da escola |
| publico_alvo | varchar(200) | N | Ex.: docentes de matemática, alunos do 9º ano |
| quantidade_publico | int | N | `CHECK (quantidade_publico > 0)` |
| prioridade_id | smallint | N | FK -> `prioridades(id)` |
| data_limite | date | S | Prazo desejado (opcional) |
| contato_nome | varchar(150) | N | Pessoa de contato na escola |
| contato_email | varchar(254) | N | E-mail de contato para a demanda |
| contato_telefone | varchar(20) | S | Telefone de contato para a demanda |
| status_id | smallint | N | FK -> `status_demanda(id)` (inicia em `PENDENTE`) |
| assumida_em | timestamptz | S | Data de início do atendimento (quando parceria é aceita) |
| concluida_em | timestamptz | S | Data de conclusão |
| criado_em | timestamptz | N | `DEFAULT now()` |
| atualizado_em | timestamptz | N | `DEFAULT now()` |

Regra adicional: `CHECK (concluida_em IS NULL OR assumida_em IS NULL OR concluida_em >= assumida_em)`.

## 4. IES, Projetos de Extensão e Solicitações de Parceria (#49)

### ies

| Coluna | Tipo | Nulo? | Descrição / regra |
|---|---|---|---|
| id | bigint | N | PK identity |
| nome | varchar(200) | N | Nome completo da instituição de ensino superior |
| sigla | varchar(30) | S | Sigla institucional (ex.: UFC, UECE, IFCE) |
| cidade_id | int | N | FK -> `cidades(id)` |
| endereco | varchar(255) | S | Endereço do campus/sede |
| site | varchar(255) | S | Portal institucional |
| contato_email | varchar(254) | N | E-mail institucional de extensão |
| contato_telefone | varchar(20) | S | Telefone institucional |
| criado_em | timestamptz | N | `DEFAULT now()` |
| atualizado_em | timestamptz | N | `DEFAULT now()` |

### projetos

| Coluna | Tipo | Nulo? | Descrição / regra |
|---|---|---|---|
| id | bigint | N | PK identity |
| ies_id | bigint | N | FK -> `ies(id)` |
| titulo | varchar(200) | N | Título do projeto de extensão |
| resumo | text | N | Resumo exibido nos cards e listagens |
| coordenador_nome | varchar(150) | S | Nome do docente/coordenador responsável (sem login) |
| coordenador_email | varchar(254) | S | E-mail de contato do responsável |
| curso | varchar(150) | S | Curso ou departamento vinculado |
| carga_horaria | int | N | Carga horária em horas. `CHECK (carga_horaria > 0)` |
| vagas | int | N | `CHECK (vagas >= 0)` |
| possui_vinculo_curricular | boolean | N | `DEFAULT false`. Indica se há vínculo com disciplina |
| disciplina | varchar(150) | S | `CHECK (NOT possui_vinculo_curricular OR disciplina IS NOT NULL)` |
| area_id | smallint | N | FK -> `areas_tematicas(id)` |
| subarea_id | smallint | S | FK -> `subareas(id)` |
| justificativa | text | S | Justificativa pedagógica (opcional no protótipo) |
| objetivos | text | S | Objetivos do projeto |
| metodologia | text | S | Metodologia aplicada |
| recursos | text | S | Recursos do projeto |
| data_inicio | date | S | Início previsto |
| data_fim | date | S | Término previsto. `CHECK (data_fim IS NULL OR data_inicio IS NULL OR data_fim >= data_inicio)` |
| status_id | smallint | N | FK -> `status_projeto(id)` (padrão `ATIVO` no protótipo) |
| destaque | boolean | N | `DEFAULT false`. Exibição em destaque |
| imagem_url | varchar(500) | S | Imagem ilustrativa do card |
| publicado_em | timestamptz | S | Data de publicação |
| criado_em | timestamptz | N | `DEFAULT now()` |
| atualizado_em | timestamptz | N | `DEFAULT now()` |

### solicitacoes_parceria

Representa o pedido de parceria entre uma demanda escolar e um projeto de extensão. A escola relacionada é obtida por `demanda_id -> demandas.escola_id` e a IES relacionada por `projeto_id -> projetos.ies_id`.

| Coluna | Tipo | Nulo? | Descrição / regra |
|---|---|---|---|
| id | bigint | N | PK identity |
| demanda_id | bigint | N | FK -> `demandas(id)` |
| projeto_id | bigint | N | FK -> `projetos(id)` |
| solicitante_tipo | varchar(10) | N | Quem iniciou o pedido: `CHECK (solicitante_tipo IN ('ESCOLA', 'IES'))` |
| status_id | smallint | N | FK -> `status_solicitacao(id)` (inicia em `PENDENTE`) |
| observacao | text | S | Nota ou justificativa curta da solicitação/resposta |
| respondida_em | timestamptz | S | Data/hora de aceite, recusa ou cancelamento |
| criado_em | timestamptz | N | `DEFAULT now()` |
| atualizado_em | timestamptz | N | `DEFAULT now()` |

Regra adicional: `UNIQUE (demanda_id, projeto_id)` para evitar solicitações duplicadas entre a mesma demanda e o mesmo projeto.

## 5. Índices recomendados para as consultas do protótipo

- `escolas`: `cidade_id`, `tipo_escola_id`, `dependencia_id` (além do `UNIQUE` em `inep`).
- `ies`: `cidade_id`.
- `demandas`: `escola_id`, `status_id`, `area_id`, `prioridade_id`, `tipo_atividade_id`, `cidade_id`.
- `projetos`: `ies_id`, `status_id`, `area_id`, `subarea_id`, `destaque`.
- `solicitacoes_parceria`: `demanda_id`, `projeto_id`, `status_id` (além do `UNIQUE (demanda_id, projeto_id)`).

## 6. Diferenças em relação ao modelo completo (#19)

- **Removidas por não haver login/autenticação na Sprint 3:** `perfis`, `usuarios`, `tokens_redefinicao_senha` e colunas `cadastrada_por`, `criado_por`, `assumida_por`, `proponente_id`.
- **Adicionadas para o fluxo Escola–IES:** `ies`, `status_solicitacao` e `solicitacoes_parceria` (que unifica o vínculo demanda–projeto antes dividido entre `candidaturas` e `demandas.assumida_por`).
- **Adiadas para sprints futuras (fora do escopo confirmado do protótipo):** `anexos_demanda`, `projeto_colaboradores`, `cronograma_atividades`, `itens_orcamento`, `mensagens`, `reunioes`, `feedbacks`, `tipos_notificacao`, `notificacoes`, `configuracoes` e `audit_log`.
