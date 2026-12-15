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
