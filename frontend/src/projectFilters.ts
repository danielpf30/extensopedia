import { Project } from "./api";

export interface ProjectFilters {
  search: string;
  areaId: string;
  state: string;
  cityId: string;
  status: string;
}

function normalizeText(value: string) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("pt-BR");
}

export function filterProjects(projects: Project[], filters: ProjectFilters) {
  return projects.filter((project) => {
    const matchesSearch = !filters.search || normalizeText(
      `${project.title} ${project.description} ${project.area} ${project.iesName}`,
    ).includes(normalizeText(filters.search));
    const matchesStatus = filters.status === "available"
      ? ["ABERTO", "ATIVO"].includes(project.statusCode)
      : filters.status === "all" || project.statusCode === filters.status;
    return matchesSearch
      && (!filters.areaId || String(project.areaId) === filters.areaId)
      && (!filters.state || project.state === filters.state)
      && (!filters.cityId || String(project.cityId) === filters.cityId)
      && matchesStatus;
  });
}
