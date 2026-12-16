$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$envFile = Join-Path $projectRoot "infra\.env"
$composeFile = Join-Path $projectRoot "infra\docker\docker-compose.yml"
$migrationsPath = Join-Path $projectRoot "infra\db\migrations"

foreach ($command in @("docker", "python", "node", "npm.cmd", "java", "powershell.exe")) {
  if (-not (Get-Command $command -ErrorAction SilentlyContinue)) {
    throw "Comando obrigatório não encontrado: $command"
  }
}

Set-Location $projectRoot

if (-not (Test-Path -LiteralPath $envFile)) {
  Write-Host "Gerando infra\.env com senhas seguras..."
  & python scripts\generate-passwords.py --env-file $envFile
  if ($LASTEXITCODE -ne 0) {
    throw "Não foi possível gerar infra\.env."
  }
} else {
  Write-Host "Usando infra\.env existente (nenhuma credencial será sobrescrita)."
}

Write-Host "Iniciando PostgreSQL..."
& docker compose -f $composeFile up -d
if ($LASTEXITCODE -ne 0) {
  throw "Não foi possível iniciar o PostgreSQL pelo Docker Compose."
}

Write-Host "Aguardando PostgreSQL ficar saudável..."
$healthDeadline = (Get-Date).AddMinutes(2)
$databaseHealthy = $false
while ((Get-Date) -lt $healthDeadline) {
  $health = & docker inspect --format="{{.State.Health.Status}}" extensopedia-postgres 2>$null
  if ($LASTEXITCODE -eq 0 -and "$health".Trim() -eq "healthy") {
    $databaseHealthy = $true
    break
  }
  Start-Sleep -Seconds 3
}
if (-not $databaseHealthy) {
  throw "PostgreSQL não ficou saudável em até 2 minutos. Consulte: docker compose -f infra/docker/docker-compose.yml logs postgres"
}

Write-Host "Aplicando migrations do banco..."
$flywayCommand = 'flyway -url="jdbc:postgresql://postgres:5432/$POSTGRES_DB" -user="$DB_MIGRATION_USER" -password="$DB_MIGRATION_PASSWORD" -locations=filesystem:/flyway/sql -connectRetries=5 migrate'
& docker run --rm --network extensopedia-network --env-file $envFile --volume "$($migrationsPath):/flyway/sql:ro" --entrypoint sh flyway/flyway:11 -c $flywayCommand
if ($LASTEXITCODE -ne 0) {
  throw "As migrations falharam; backend e frontend não foram iniciados."
}

Write-Host "Instalando dependências do frontend (npm install)..."
Push-Location (Join-Path $projectRoot "frontend")
try {
  & npm.cmd install
  if ($LASTEXITCODE -ne 0) {
    throw "A instalação das dependências do frontend falhou."
  }
} finally {
  Pop-Location
}

Write-Host "Abrindo backend e frontend em terminais separados..."
$backendProcess = Start-Process -FilePath "powershell.exe" -WorkingDirectory $projectRoot -ArgumentList @(
  "-NoExit",
  "-Command",
  "& .\backend\mvnw.cmd -f backend\pom.xml spring-boot:run"
) -PassThru
$frontendProcess = Start-Process -FilePath "powershell.exe" -WorkingDirectory (Join-Path $projectRoot "frontend") -ArgumentList @(
  "-NoExit",
  "-Command",
  "npm.cmd run dev -- --host"
) -PassThru

Write-Host ""
Write-Host "Ambiente iniciado."
Write-Host "Frontend: http://localhost:5173 (ou http://127.0.0.1:5173)"
Write-Host "Backend:  http://localhost:8080/api/escolas"
Write-Host "Terminais dos processos: backend PID $($backendProcess.Id), frontend PID $($frontendProcess.Id)"
