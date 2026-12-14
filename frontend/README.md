# Frontend

Aplicação React + TypeScript integrada à API Spring Boot. Escolas, IES,
catálogos, demandas, projetos e solicitações são carregados e persistidos pelo
backend/PostgreSQL.

## Executar localmente

1. Inicie o PostgreSQL e aplique as migrations conforme o [README da raiz](../README.md).
2. Na raiz do projeto, inicie o backend na porta `8080`, informando as credenciais
   de aplicação configuradas em `infra/.env`:

   ```powershell
   $env:DB_URL = "jdbc:postgresql://localhost:5432/extensopedia"
   $env:DB_USER = "extensopedia_app"
   $env:DB_PASSWORD = "<DB_APP_PASSWORD de infra/.env>"
   .\backend\mvnw.cmd -f backend\pom.xml spring-boot:run
   ```

3. Em outro terminal:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

O Vite encaminha `/api` para `http://localhost:8080`. Para outra URL, defina
`VITE_API_URL` no ambiente do frontend ou em `frontend/.env.local`.

Para validar a versão de produção, execute `npm run build`.
