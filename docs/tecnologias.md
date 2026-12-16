# Tecnologias e justificativas

Este guia explica as tecnologias presentes na implementação atual do
Extensopédia e o motivo de cada escolha. A [ADR 001 — Stack](adr/001-stack.md)
registra também decisões propostas para etapas futuras; essas propostas não
significam que a tecnologia já esteja instalada ou em uso.

## Backend

| Tecnologia | Uso no projeto | Por que foi escolhida |
|---|---|---|
| Java 21 | Linguagem e runtime da API | É uma versão LTS, oferece suporte de longo prazo e aproveita a experiência da equipe com Java. |
| Spring Boot 3.4.3 | Base da aplicação backend | Simplifica a configuração de uma aplicação Java e integra os componentes web, persistência e validação usados pela API. |
| Spring Web | Endpoints REST | Recebe requisições HTTP e troca dados JSON com o frontend. |
| Spring Data JPA e Hibernate | Persistência e mapeamento objeto-relacional | Mapeiam as entidades Java para tabelas e reduzem código repetitivo de acesso a dados. O schema continua controlado pelas migrations, não pelo Hibernate. |
| Jakarta Bean Validation | Validação dos dados recebidos pela API | Anotações como `@NotNull`, `@Email` e `@Positive` verificam os dados na entrada, antes da execução das regras de negócio. |
| Driver JDBC do PostgreSQL | Conexão do backend com o banco | Permite que a aplicação Java se conecte ao PostgreSQL por meio da configuração de datasource do Spring. |
| Maven e Maven Wrapper | Dependências, build e execução | O `pom.xml` descreve dependências e plugins; o wrapper fixa a versão do Maven e permite executar o build sem instalar Maven separadamente. |
| Spring Boot Test e JUnit 5 | Testes do backend | O starter de teste integra os testes ao Spring; o teste atual verifica que o contexto da aplicação inicia. |

As versões e dependências do backend estão em [pom.xml](../backend/pom.xml).

## Frontend

| Tecnologia | Uso no projeto | Por que foi escolhida |
|---|---|---|
| React 18 | Interface web | A composição por componentes facilita reutilizar elementos e construir telas interativas para escolas e IES. |
| TypeScript | Linguagem do frontend | Tipos para entidades e respostas da API ajudam a encontrar inconsistências durante o desenvolvimento, antes de executar a aplicação. |
| Vite 8 | Servidor de desenvolvimento e build | Fornece recarga rápida durante o desenvolvimento e gera os arquivos da aplicação para publicação. Também encaminha `/api` ao backend local durante o desenvolvimento. |
| React Router 7 | Navegação no navegador | Define as rotas da aplicação — como início, área da escola e área da IES — sem recarregar a página inteira. |
| Node.js | Runtime das ferramentas do frontend | Executa o Vite e outras ferramentas JavaScript usadas para desenvolver e gerar a aplicação. |
| npm | Gerenciador de pacotes e scripts | Instala as dependências declaradas e executa comandos padronizados, como `npm run dev` e `npm run build`. O `package-lock.json` registra as versões resolvidas. |

As dependências estão em [package.json](../frontend/package.json), e o proxy
local do Vite está em [vite.config.ts](../frontend/vite.config.ts).

## Banco de dados e infraestrutura

| Tecnologia | Uso no projeto | Por que foi escolhida |
|---|---|---|
| PostgreSQL 16 | Banco relacional | As entidades têm relacionamentos e regras de integridade que se beneficiam de chaves estrangeiras, constraints e transações. A versão major fixa torna o ambiente reproduzível. |
| Docker | Execução isolada do PostgreSQL | Evita exigir uma instalação local do servidor de banco e mantém a mesma versão para a equipe. |
| Docker Compose | Inicialização do ambiente local | Descreve em um arquivo o container, as variáveis, a rede, o volume persistente e o healthcheck do PostgreSQL. |
| Flyway 11 | Controle de versão do schema | Aplica migrations SQL em ordem e registra quais foram executadas, permitindo preparar o banco de forma repetível. As migrations atuais também incluem dados de demonstração. |
| SQL | Migrations e seeds | Deixa explícitas as tabelas, constraints e alterações do banco, facilitando revisão e correspondência com o DER. |
| `scram-sha-256` | Autenticação de conexões PostgreSQL | Usa o mecanismo SCRAM configurado pelo PostgreSQL e evita enviar a senha em texto simples durante a autenticação. |

O serviço e suas configurações estão em
[docker-compose.yml](../infra/docker/docker-compose.yml); as migrations ficam
em [infra/db/migrations](../infra/db/migrations/).

## Automação e suporte local

| Tecnologia | Uso no projeto | Por que foi escolhida |
|---|---|---|
| Python 3 e `secrets` | Geração de credenciais em `infra/.env` | A biblioteca padrão gera senhas com fonte criptograficamente segura, sem adicionar dependências ao script. |
| Shell POSIX (`sh`) | Inicialização do container PostgreSQL | Os scripts criam os papéis, bancos e extensões quando o volume do PostgreSQL é inicializado pela primeira vez. |
| PowerShell | Inicialização local no Windows | `iniciar-ambiente.ps1` reúne verificações, inicialização do banco, migrations, instalação do frontend e abertura dos serviços. |
| Make | Atalhos opcionais de desenvolvimento | Agrupa comandos frequentes de documentação, banco e migrations; o uso é opcional quando o comando equivalente está disponível diretamente. |

## Planejado, mas ainda não usado na implementação atual

Algumas tecnologias descritas na ADR 001 pertencem à arquitetura proposta e
não fazem parte dos serviços atualmente configurados:

| Tecnologia | Motivo previsto | Situação atual |
|---|---|---|
| Nginx | Servir o frontend e encaminhar requisições da API por um proxy reverso. | Não há serviço Nginx ativo no Compose atual; no desenvolvimento, o proxy `/api` é feito pelo Vite. |
| Spring Security e sessão por cookie | Proteger funcionalidades autenticadas. | A Sprint 3 está sem autenticação; esse componente não está nas dependências atuais do backend. |
| Testcontainers | Executar testes de integração usando PostgreSQL real. | Ainda não está nas dependências do projeto. |
| Vitest e Testing Library | Testar componentes e comportamento do frontend. | Ainda não estão nas dependências do frontend. |
| Haversine | Calcular distância entre localidades sem instalar PostGIS. | É uma proposta para busca por proximidade, não uma funcionalidade implementada. |

Para detalhes das decisões arquiteturais, alternativas consideradas e
consequências, consulte a [ADR 001 — Stack](adr/001-stack.md).
