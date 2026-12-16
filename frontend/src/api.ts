export interface Institution {
  id: string;
  name: string;
  city: string;
  state: string;
}

export interface CatalogOption {
  id: number;
  code: string;
  name: string;
}

export interface CatalogCity {
  id: number;
  name: string;
  state: string;
}

export interface Catalogs {
  areas: CatalogOption[];
  activityTypes: CatalogOption[];
  priorities: CatalogOption[];
  cities: CatalogCity[];
}

export interface Demand {
  id: string;
  schoolId: string;
  schoolName: string;
  title: string;
  description: string;
  areaId: number;
  area: string;
  cityId: number;
  city: string;
  state: string;
  audience: string;
  priority: string;
  statusCode: string;
  status: string;
}

export interface NewDemand {
  schoolId: string;
  title: string;
  description: string;
  areaId: number;
  activityTypeId: number;
  audience: string;
  audienceSize: number;
  priorityId: number;
  contactName: string;
  contactEmail: string;
}

export interface Project {
  id: string;
  iesId: string;
  iesName: string;
  title: string;
  description: string;
  areaId: number;
  area: string;
  status: string;
  statusCode: string;
  activityType: string;
  goals: string;
  methodology: string;
  team: string;
  resources: string;
  audience: string;
  schoolSlots: number | null;
  cityId: number | null;
  city: string;
  state: string;
  startDate: string | null;
  endDate: string | null;
  coordinatorName: string;
  coverImageId: string | null;
}

export interface ProjectUpdate {
  id: number;
  projectId: string;
  projectTitle: string;
  projectCoverImageId: string | null;
  iesId: string;
  iesName: string;
  authorName: string;
  text: string;
  imageId: string | null;
  createdAt: string;
}

export interface NewProjectUpdate {
  authorName: string;
  text: string;
  image?: File;
}

export interface NewProject {
  iesId: string;
  title: string;
  description: string;
  areaId: number;
  activityTypeId: number;
  coordinatorName: string;
  goals: string;
  methodology: string;
  team: string;
  resources: string;
  audience: string;
  schoolSlots: number | null;
  cityId: number | null;
  startDate: string | null;
  endDate: string | null;
  coverImage?: File;
}

export interface ProjectInterest {
  id: string;
  projectId: string;
  projectTitle: string;
  schoolId: string;
  schoolName: string;
  statusCode: "PENDENTE" | "ACEITA" | "RECUSADA";
  createdAt: string;
}

export interface PartnershipRequest {
  id: string;
  demandId: string;
  demandTitle: string;
  schoolId: string;
  schoolName: string;
  iesId: string;
  iesName: string;
  projectTitle: string;
  status: "PENDING" | "ACCEPTED" | "DECLINED" | "CANCELLED";
}

interface ApiInstitution {
  id: number;
  nome: string;
  cidade: string;
  uf: string;
}

interface ApiDemand {
  id: number;
  escolaId: number;
  escolaNome: string;
  titulo: string;
  descricao: string;
  areaId: number;
  areaNome: string;
  cidadeId: number;
  cidadeNome: string;
  uf: string;
  publicoAlvo: string | null;
  prioridadeNome: string;
  statusCodigo: string;
  statusNome: string;
}

interface ApiProject {
  id: number;
  iesId: number;
  iesNome: string;
  titulo: string;
  descricao: string;
  areaId: number;
  areaNome: string;
  tipoAtividadeNome: string;
  objetivos: string | null;
  metodologia: string | null;
  equipeResponsavel: string | null;
  recursosDisponiveis: string | null;
  publicoAlvo: string | null;
  vagasEscolas: number | null;
  cidadeId: number | null;
  cidadeNome: string;
  uf: string;
  dataInicio: string | null;
  dataFim: string | null;
  coordenadorNome: string;
  imagemCapaId: string | null;
  statusCodigo: string;
  statusNome: string;
}

interface ApiProjectInterest {
  id: number;
  projetoId: number;
  projetoTitulo: string;
  escolaId: number;
  escolaNome: string;
  statusCodigo: ProjectInterest["statusCode"];
  criadoEm: string;
}

interface ApiProjectUpdate {
  id: number;
  projetoId: number;
  projetoTitulo: string;
  projetoImagemCapaId: string | null;
  iesId: number;
  iesNome: string;
  autorNome: string;
  texto: string;
  imagemId: string | null;
  criadoEm: string;
}

interface ApiPartnershipRequest {
  id: number;
  demandaId: number;
  demandaTitulo: string;
  escolaId: number;
  escolaNome: string;
  iesId: number;
  iesNome: string;
  projetoTitulo: string;
  statusCodigo: string;
}

interface ApiCatalogs {
  areas: { id: number; codigo: string; nome: string }[];
  tiposAtividade: { id: number; codigo: string; nome: string }[];
  prioridades: { id: number; codigo: string; nome: string }[];
  cidades: { id: number; nome: string; uf: string }[];
}

const API_BASE_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

function errorMessage(body: unknown, fallback: string) {
  if (typeof body === "string" && body.trim()) return body;
  if (body && typeof body === "object") {
    const details = body as Record<string, unknown>;
    for (const key of ["detail", "message", "title", "error"]) {
      if (typeof details[key] === "string" && details[key]) return details[key];
    }
  }
  return fallback;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init?.body && !(init.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const text = await response.text();
  let body: unknown;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  if (!response.ok) {
    throw new Error(errorMessage(body, `A API respondeu com o status ${response.status}.`));
  }
  return body as T;
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("pt-BR");
}

function mapDemand(item: ApiDemand): Demand {
  return {
    id: String(item.id),
    schoolId: String(item.escolaId),
    schoolName: item.escolaNome,
    title: item.titulo,
    description: item.descricao,
    areaId: item.areaId,
    area: item.areaNome,
    cityId: item.cidadeId,
    city: item.cidadeNome,
    state: item.uf,
    audience: item.publicoAlvo || "Não informado",
    priority: item.prioridadeNome,
    statusCode: item.statusCodigo,
    status: item.statusNome,
  };
}

function mapProject(item: ApiProject): Project {
  return {
    id: String(item.id),
    iesId: String(item.iesId),
    iesName: item.iesNome,
    title: item.titulo,
    description: item.descricao,
    areaId: item.areaId,
    area: item.areaNome,
    status: item.statusNome,
    statusCode: item.statusCodigo,
    activityType: item.tipoAtividadeNome,
    goals: item.objetivos || "",
    methodology: item.metodologia || "",
    team: item.equipeResponsavel || "",
    resources: item.recursosDisponiveis || "",
    audience: item.publicoAlvo || "",
    schoolSlots: item.vagasEscolas,
    cityId: item.cidadeId,
    city: item.cidadeNome,
    state: item.uf,
    startDate: item.dataInicio,
    endDate: item.dataFim,
    coordinatorName: item.coordenadorNome,
    coverImageId: item.imagemCapaId,
  };
}

function mapProjectInterest(item: ApiProjectInterest): ProjectInterest {
  return {
    id: String(item.id),
    projectId: String(item.projetoId),
    projectTitle: item.projetoTitulo,
    schoolId: String(item.escolaId),
    schoolName: item.escolaNome,
    statusCode: item.statusCodigo,
    createdAt: item.criadoEm,
  };
}

function mapProjectUpdate(item: ApiProjectUpdate): ProjectUpdate {
  return {
    id: item.id,
    projectId: String(item.projetoId),
    projectTitle: item.projetoTitulo,
    projectCoverImageId: item.projetoImagemCapaId,
    iesId: String(item.iesId),
    iesName: item.iesNome,
    authorName: item.autorNome,
    text: item.texto,
    imageId: item.imagemId,
    createdAt: item.criadoEm,
  };
}

function mapRequest(item: ApiPartnershipRequest): PartnershipRequest {
  const statuses: Record<string, PartnershipRequest["status"]> = {
    PENDENTE: "PENDING",
    PENDING: "PENDING",
    ACEITA: "ACCEPTED",
    ACCEPTED: "ACCEPTED",
    RECUSADA: "DECLINED",
    DECLINED: "DECLINED",
    CANCELADA: "CANCELLED",
    CANCELLED: "CANCELLED",
  };
  const status = statuses[item.statusCodigo.toUpperCase()];
  if (!status) throw new Error(`Status de solicitação não reconhecido: ${item.statusCodigo}`);
  return {
    id: String(item.id),
    demandId: String(item.demandaId),
    demandTitle: item.demandaTitulo,
    schoolId: String(item.escolaId),
    schoolName: item.escolaNome,
    iesId: String(item.iesId),
    iesName: item.iesNome,
    projectTitle: item.projetoTitulo,
    status,
  };
}

function toQuery(values: Record<string, string | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export const api = {
  catalogs: async (): Promise<Catalogs> => {
    const result = await request<ApiCatalogs>("/catalogos");
    return {
      areas: result.areas.map(({ id, codigo, nome }) => ({ id, code: codigo, name: nome })),
      activityTypes: result.tiposAtividade.map(({ id, codigo, nome }) => ({ id, code: codigo, name: nome })),
      priorities: result.prioridades.map(({ id, codigo, nome }) => ({ id, code: codigo, name: nome })),
      cities: result.cidades.map(({ id, nome, uf }) => ({ id, name: nome, state: uf })),
    };
  },
  schools: async (): Promise<Institution[]> =>
    (await request<ApiInstitution[]>("/escolas")).map((item) => ({
      id: String(item.id),
      name: item.nome,
      city: item.cidade,
      state: item.uf,
    })),
  ies: async (): Promise<Institution[]> =>
    (await request<ApiInstitution[]>("/ies")).map((item) => ({
      id: String(item.id),
      name: item.nome,
      city: item.cidade,
      state: item.uf,
    })),
  demands: async (schoolId?: string, search?: string, areaId?: string, cityId?: string) => {
    const items = (await request<ApiDemand[]>(
      `/demandas${toQuery({ areaId, cidadeId: cityId })}`,
    )).map(mapDemand);
    return items.filter((demand) => {
      const matchesSchool = !schoolId || demand.schoolId === schoolId;
      const haystack = normalize(`${demand.title} ${demand.description} ${demand.area} ${demand.schoolName}`);
      return matchesSchool && (!search || haystack.includes(normalize(search)));
    });
  },
  projects: async (search?: string, areaId?: string) => {
    const items = (await request<ApiProject[]>("/projetos")).map(mapProject);
    return items.filter((project) =>
      (!search || normalize(`${project.title} ${project.description} ${project.area}`).includes(normalize(search)))
      && (!areaId || String(project.areaId) === areaId),
    );
  },
  project: async (id: string) => mapProject(await request<ApiProject>(`/projetos/${id}`)),
  projectInterests: async (projectId: string, schoolId?: string) =>
    (await request<ApiProjectInterest[]>(
      `/projetos/${projectId}/interesses${toQuery({ escolaId: schoolId })}`,
    )).map(mapProjectInterest),
  createProjectInterest: async (projectId: string, schoolId: string) =>
    mapProjectInterest(await request<ApiProjectInterest>(`/projetos/${projectId}/interesses`, {
      method: "POST",
      body: JSON.stringify({ escolaId: Number(schoolId) }),
    })),
  respondProjectInterest: async (projectId: string, interestId: string, statusCode: "ACEITA" | "RECUSADA") =>
    mapProjectInterest(await request<ApiProjectInterest>(`/projetos/${projectId}/interesses/${interestId}`, {
      method: "PATCH",
      body: JSON.stringify({ statusCodigo: statusCode }),
    })),
  projectUpdates: async (projectId: string) =>
    (await request<ApiProjectUpdate[]>(`/projetos/${projectId}/publicacoes`)).map(mapProjectUpdate),
  projectUpdatesFeed: async () =>
    (await request<ApiProjectUpdate[]>("/publicacoes")).map(mapProjectUpdate),
  createProjectUpdate: async (projectId: string, input: NewProjectUpdate) => {
    const body = new FormData();
    body.set("autorNome", input.authorName);
    body.set("texto", input.text);
    if (input.image) body.set("imagem", input.image);
    const item = await request<ApiProjectUpdate>(`/projetos/${projectId}/publicacoes`, {
      method: "POST",
      body,
    });
    return mapProjectUpdate(item);
  },
  projectImageUrl: (imageId: string) => `${API_BASE_URL}/publicacoes/${imageId}/imagem`,
  projectCoverUrl: (imageId: string) => `${API_BASE_URL}/projetos/capas/${imageId}`,
  createDemand: async (input: NewDemand) => {
    const item = await request<ApiDemand>("/demandas", {
      method: "POST",
      body: JSON.stringify({
        escolaId: Number(input.schoolId),
        titulo: input.title,
        descricao: input.description,
        areaId: input.areaId,
        tipoAtividadeId: input.activityTypeId,
        publicoAlvo: input.audience,
        quantidadePublico: input.audienceSize,
        prioridadeId: input.priorityId,
        contatoNome: input.contactName,
        contatoEmail: input.contactEmail,
      }),
    });
    return mapDemand(item);
  },
  createProject: async (input: NewProject) => {
    const body = new FormData();
    body.set("projeto", new Blob([JSON.stringify({
      iesId: Number(input.iesId),
      titulo: input.title,
      descricao: input.description,
      areaId: input.areaId,
      tipoAtividadeId: input.activityTypeId,
      objetivos: input.goals,
      metodologia: input.methodology,
      equipeResponsavel: input.team,
      recursosDisponiveis: input.resources,
      publicoAlvo: input.audience,
      vagasEscolas: input.schoolSlots,
      cidadeId: input.cityId,
      dataInicio: input.startDate,
      dataFim: input.endDate,
      coordenadorNome: input.coordinatorName,
    })], { type: "application/json" }));
    if (input.coverImage) body.set("imagemCapa", input.coverImage);
    const item = await request<ApiProject>("/projetos", {
      method: "POST",
      body,
    });
    return mapProject(item);
  },
  updateProjectCover: async (projectId: string, coverImage: File) => {
    const body = new FormData();
    body.set("imagemCapa", coverImage);
    const item = await request<ApiProject>(`/projetos/${projectId}/capa`, {
      method: "PATCH",
      body,
    });
    return mapProject(item);
  },
  requests: async (schoolId: string) =>
    (await request<ApiPartnershipRequest[]>(
      `/solicitacoes-parceria${toQuery({ escolaId: schoolId })}`,
    )).map(mapRequest),
  requestsForIes: async (iesId: string) =>
    (await request<ApiPartnershipRequest[]>("/solicitacoes-parceria"))
      .map(mapRequest)
      .filter((item) => item.iesId === iesId),
  createRequest: async (demandId: string, projectId: string) => {
    const item = await request<ApiPartnershipRequest>("/solicitacoes-parceria", {
      method: "POST",
      body: JSON.stringify({ demandaId: Number(demandId), projetoId: Number(projectId) }),
    });
    return mapRequest(item);
  },
  respondToRequest: async (id: string, status: "ACCEPTED" | "DECLINED") => {
    const item = await request<ApiPartnershipRequest>(`/solicitacoes-parceria/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ statusCodigo: status === "ACCEPTED" ? "ACEITA" : "RECUSADA" }),
    });
    return mapRequest(item);
  },
};
