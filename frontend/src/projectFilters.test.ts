import { describe, expect, it } from "vitest";
import { Project } from "./api";
import { filterProjects, ProjectFilters } from "./projectFilters";

const filters: ProjectFilters = {
  search: "",
  areaId: "",
  state: "",
  cityId: "",
  status: "available",
};

function makeProject(overrides: Partial<Project>): Project {
  return {
    id: "1",
    iesId: "1",
    iesName: "Universidade Estadual",
    title: "Laboratório de Letramento Digital",
    description: "Oficinas de formação docente",
    areaId: 2,
    area: "Tecnologia",
    status: "Aberto",
    statusCode: "ABERTO",
    activityType: "Curso",
    goals: "",
    methodology: "",
    team: "",
    resources: "",
    audience: "",
    schoolSlots: null,
    cityId: 10,
    city: "Fortaleza",
    state: "CE",
    startDate: null,
    endDate: null,
    coordinatorName: "Ana Silva",
    coverImageId: null,
    ...overrides,
  };
}

describe("filterProjects", () => {
  it("shows only open and active projects by default and searches without accents", () => {
    const projects = [
      makeProject({}),
      makeProject({ id: "2", title: "Oficina concluída", status: "Concluído", statusCode: "CONCLUIDO" }),
      makeProject({ id: "3", title: "Programa ativo", status: "Ativo", statusCode: "ATIVO" }),
    ];

    const result = filterProjects(projects, { ...filters, search: "letramento" });

    expect(result.map((project) => project.id)).toEqual(["1"]);
  });

  it("combines area, state, city, and exact status filters", () => {
    const projects = [
      makeProject({}),
      makeProject({ id: "2", areaId: 3 }),
      makeProject({ id: "3", state: "SP" }),
      makeProject({ id: "4", cityId: 11 }),
    ];

    const result = filterProjects(projects, {
      ...filters,
      areaId: "2",
      state: "CE",
      cityId: "10",
      status: "ABERTO",
    });

    expect(result.map((project) => project.id)).toEqual(["1"]);
  });

  it("includes finished projects when all statuses are requested", () => {
    const finished = makeProject({ status: "Concluído", statusCode: "CONCLUIDO" });

    expect(filterProjects([finished], { ...filters, status: "all" })).toEqual([finished]);
  });
});
