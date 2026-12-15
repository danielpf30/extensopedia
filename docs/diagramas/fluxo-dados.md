# Fluxo de dados: do clique à interface

O diagrama usa o cadastro de uma demanda como exemplo de escrita. Listagens
seguem o mesmo caminho com `GET` e sem validação de corpo; a resposta volta
pelas mesmas camadas. Atualizações de status usam `PATCH`.

```mermaid
flowchart TD
    USER["Usuário clica ou envia formulário"]
    REACT["Componente React<br/>frontend/src/App.tsx"]
    HANDLER["Handler do evento<br/>onSubmit ou ação de clique"]
    CLIENT["Cliente da API<br/>frontend/src/api.ts<br/>monta URL, método e JSON"]
    FETCH["fetch HTTP<br/>/api/demandas"]
    VITE["Proxy de desenvolvimento do Vite<br/>/api → localhost:8080"]
    CONTROLLER["Controller Spring Boot<br/>recebe a requisição e converte o JSON"]
    VALID{"Corpo válido?<br/>@Valid em operações de escrita"}
    SERVICE["Service<br/>regras de negócio e busca de entidades relacionadas"]
    REPOSITORY["Spring Data JPA Repository"]
    ORM["JPA / Hibernate + JDBC<br/>converte operações em SQL"]
    DB[("PostgreSQL<br/>consulta ou grava os dados")]

    USER --> REACT --> HANDLER --> CLIENT --> FETCH --> VITE --> CONTROLLER --> VALID
    VALID -- "Não" --> HTTP_ERROR["Resposta HTTP de erro"]
    VALID -- "Sim ou requisição GET sem corpo" --> SERVICE
    SERVICE --> REPOSITORY --> ORM --> DB

    DB -- "resultado da consulta ou confirmação da gravação" --> ORM_RETURN["Hibernate mapeia o resultado"]
    ORM_RETURN --> REPOSITORY_RETURN["Repository devolve entidades"]
    REPOSITORY_RETURN --> SERVICE_RETURN["Service aplica o resultado e cria o DTO de resposta"]
    SERVICE_RETURN --> JSON["Controller devolve status HTTP e JSON"]
    JSON --> PROXY_RETURN["Vite encaminha a resposta"]
    PROXY_RETURN --> FETCH_RETURN["fetch recebe a resposta"]
    FETCH_RETURN --> CHECK{"Resposta HTTP bem-sucedida?"}
    CHECK -- "Sim" --> MAP["api.ts interpreta o JSON<br/>e mapeia campos para os tipos do frontend"]
    MAP --> SUCCESS["Handler atualiza ou recarrega os dados<br/>e define a mensagem de sucesso"]
    SUCCESS --> STATE["Estado React atualizado"]
    STATE --> SCREEN["React renderiza a interface atualizada"]
    SCREEN --> USER

    VALID -. "Dados inválidos" .-> HTTP_ERROR
    SERVICE -. "Regra de negócio ou persistência falhou" .-> HTTP_ERROR
    DB -. "Constraint ou erro SQL" .-> HTTP_ERROR
    HTTP_ERROR --> PROXY_RETURN
    CHECK -- "Não" --> THROW["api.ts lança um erro"]
    THROW --> CATCH["Handler captura o erro<br/>e atualiza a mensagem de feedback"]
    CATCH --> SCREEN
```

## Leitura do fluxo

1. A ação do usuário aciona um handler em `App.tsx`.
2. `api.ts` prepara a chamada `GET`, `POST` ou `PATCH` e usa `fetch`. No
   desenvolvimento, o Vite encaminha `/api` ao backend em `localhost:8080`.
3. O controller Spring recebe a chamada. Para operações de escrita, valida o
   DTO de entrada com `@Valid` e encaminha o trabalho ao service.
4. O service aplica as regras de negócio e usa repositories para consultar ou
   salvar entidades. JPA/Hibernate gera SQL, enviado ao PostgreSQL pelo JDBC.
5. Na volta, o service transforma o resultado em DTO; o Spring o serializa como
   JSON e envia o status HTTP ao frontend.
6. `api.ts` verifica o status, interpreta o JSON e adapta os nomes/campos da API
   aos tipos usados pelo frontend. O handler atualiza ou recarrega os dados e o
   React redesenha a interface.
7. Se houver erro, `api.ts` lança uma exceção e o handler mostra o feedback de
   erro na interface.

O proxy mostrado é o do Vite para desenvolvimento local; o diagrama não
representa um proxy de produção.
