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
  });
});
