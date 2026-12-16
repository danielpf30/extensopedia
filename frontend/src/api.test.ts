import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "./api";

describe("project publication and interest API", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("maps project cover information into public feed publications", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      text: async () => JSON.stringify([{
        id: 8,
        projetoId: 5,
        projetoTitulo: "Laboratório de Letramento Digital",
        projetoImagemCapaId: "cover-uuid",
        iesId: 3,
        iesNome: "Universidade Estadual",
        autorNome: "Ana Silva",
        texto: "Oficina realizada",
        imagemId: null,
        criadoEm: "2026-12-15T12:00:00Z",
      }]),
    });

    const updates = await api.projectUpdatesFeed();

    expect(updates[0]).toMatchObject({
      projectId: "5",
      projectCoverImageId: "cover-uuid",
      authorName: "Ana Silva",
      text: "Oficina realizada",
    });
  });

  it("submits a school interest for the selected project", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      text: async () => JSON.stringify({
        id: 11,
        projetoId: 5,
        projetoTitulo: "Laboratório de Letramento Digital",
        escolaId: 7,
        escolaNome: "Escola Municipal",
        statusCodigo: "PENDENTE",
        criadoEm: "2026-12-15T12:00:00Z",
      }),
    });

    const interest = await api.createProjectInterest("5", "7");

    expect(fetchMock).toHaveBeenCalledWith("/api/projetos/5/interesses", expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ escolaId: 7 }),
    }));
    expect(interest).toMatchObject({ projectId: "5", schoolId: "7", statusCode: "PENDENTE" });
import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "./api";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("api", () => {
  it("normaliza uma demanda e seus campos da API", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify([{
      id: 7,
      escolaId: 3,
      escolaNome: "Escola Central",
      titulo: "Laboratório",
      descricao: "Montar laboratório",
      areaId: 2,
      areaNome: "Educação",
      cidadeId: 4,
      cidadeNome: "Fortaleza",
      uf: "CE",
      publicoAlvo: "Alunos",
      prioridadeNome: "Alta",
      statusNome: "Aberta",
    }]), { status: 200, headers: { "Content-Type": "application/json" } })));

    const demands = await api.demands(undefined, "laboratorio");

    expect(demands).toHaveLength(1);
    expect(demands[0]).toMatchObject({
      id: "7",
      schoolId: "3",
      schoolName: "Escola Central",
      title: "Laboratório",
      city: "Fortaleza",
      state: "CE",
    });
  });

  it("normaliza os status das solicitações de parceria", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify([{
      id: 12,
      demandaId: 7,
      demandaTitulo: "Laboratório",
      escolaId: 3,
      escolaNome: "Escola Central",
      iesId: 5,
      iesNome: "Universidade Teste",
      projetoTitulo: "Projeto Ciência",
      statusCodigo: "ACEITA",
    }]), { status: 200, headers: { "Content-Type": "application/json" } })));

    const requests = await api.requests("3");

    expect(requests[0]).toMatchObject({
      id: "12",
      demandId: "7",
      iesId: "5",
      projectTitle: "Projeto Ciência",
      status: "ACCEPTED",
    });
  });

  it("envia a criação de solicitação como JSON", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      id: 12,
      demandaId: 7,
      demandaTitulo: "Laboratório",
      escolaId: 3,
      escolaNome: "Escola Central",
      iesId: 5,
      iesNome: "Universidade Teste",
      projetoTitulo: "Projeto Ciência",
      statusCodigo: "PENDENTE",
    }), { status: 201, headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await api.createRequest("7", "9");

    expect(result.status).toBe("PENDING");
    expect(fetchMock).toHaveBeenCalledWith("/api/solicitacoes-parceria", expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ demandaId: 7, projetoId: 9 }),
    }));
  });

  it("transforma respostas HTTP de erro em mensagem legível", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ message: "Já existe uma solicitação entre este projeto e esta demanda" }),
      { status: 409, headers: { "Content-Type": "application/json" } },
    )));

    await expect(api.createRequest("7", "9")).rejects.toThrow(
      "Já existe uma solicitação entre este projeto e esta demanda",
    );
  });
});
