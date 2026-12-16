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
`/solicitacoes-parceria`. A lista pública de projetos pode ser filtrada na
interface por área, estado, cidade e status. Escolas podem manifestar interesse
em `/projetos/{id}/interesses`; a IES responsável analisa as manifestações no
perfil do projeto. Os detalhes do projeto incluem metodologia, equipe e recursos
informados no cadastro. O diário de bordo dos projetos usa
`/projetos/{id}/publicacoes` para listar e publicar atualizações com fotos PNG
ou JPEG de até 5 MB. O feed global está em `/publicacoes`; capas de projeto
podem ser enviadas na criação ou atualizadas em `/projetos/{id}/capa`.

A migration `V008__projetos_disponiveis_e_interesses.sql` adiciona os campos de
detalhamento e a persistência das manifestações de interesse.

As publicações ficam no PostgreSQL; os arquivos de imagem são gravados por
padrão em `backend/uploads/project-updates/`. Para outro destino, configure
`PROJECT_UPLOAD_DIR` e mantenha esse diretório em armazenamento persistente
entre reinicializações e implantações. As capas são armazenadas em
`backend/uploads/project-covers/` (configurável por `PROJECT_COVER_UPLOAD_DIR`)
e também exigem armazenamento persistente.
