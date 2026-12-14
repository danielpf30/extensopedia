# Backend

API REST em Spring Boot que lê e grava os dados no PostgreSQL. O schema e os
dados de demonstração são preparados pelas migrations de `infra/db`.

## Executar localmente

Com o PostgreSQL iniciado, as migrations aplicadas e os valores do arquivo
`infra/.env` disponíveis:

```powershell
$env:DB_URL = "jdbc:postgresql://localhost:5432/extensopedia"
$env:DB_USER = "extensopedia_app"
$env:DB_PASSWORD = "<DB_APP_PASSWORD de infra/.env>"
.\backend\mvnw.cmd -f backend\pom.xml spring-boot:run
```

A API fica disponível em `http://localhost:8080/api`. Os endpoints incluem
`/catalogos`, `/escolas`, `/ies`, `/demandas`, `/projetos` e
`/solicitacoes-parceria`.
