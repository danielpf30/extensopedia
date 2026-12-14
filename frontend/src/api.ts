export interface Institution {
  id: string;
  name: string;
  city: string;
  state: string;
}

export interface Demand {
  id: string;
  schoolId: string;
  schoolName: string;
  title: string;
  description: string;
  area: string;
  audience: string;
  priority: string;
  status: string;
}

export interface NewDemand {
  schoolId: string;
  title: string;
  description: string;
  area: string;
  audience: string;
  priority: string;
}

export interface Project {
  id: string;
  iesId: string;
  iesName: string;
  title: string;
  description: string;
  area: string;
  status: string;
}

export interface NewProject {
  iesId: string;
  title: string;
  description: string;
  area: string;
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
  status: "PENDING" | "ACCEPTED" | "DECLINED";
}

const schools: Institution[] = [
  { id: "school-1", name: "Escola Municipal Modelo de Cajazeiras", city: "Cajazeiras", state: "PB" },
  { id: "school-2", name: "Escola Estadual Modelo de Sousa", city: "Sousa", state: "PB" },
  { id: "school-3", name: "Escola Municipal do Vale do Piancó", city: "Pombal", state: "PB" },
];

const iesInstitutions: Institution[] = [
  { id: "ies-1", name: "UFCG — Centro de Formação de Professores", city: "Cajazeiras", state: "PB" },
  { id: "ies-2", name: "IFPB — Campus Sousa", city: "Sousa", state: "PB" },
  { id: "ies-3", name: "IFPB — Campus Cajazeiras", city: "Cajazeiras", state: "PB" },
  { id: "ies-4", name: "UFCG — Centro de Ciências Jurídicas e Sociais", city: "Sousa", state: "PB" },
];

let demands: Demand[] = [
  {
    id: "demand-1",
    schoolId: "school-1",
    schoolName: "Escola Municipal Modelo de Cajazeiras",
    title: "Convivência com o semiárido e uso consciente da água",
    description: "A escola busca oficinas e atividades educativas sobre preservação da água e soluções sustentáveis para a região.",
    area: "Meio ambiente",
    audience: "Estudantes e educadores",
    priority: "Alta",
    status: "Pendente",
  },
  {
    id: "demand-2",
    schoolId: "school-1",
    schoolName: "Escola Municipal Modelo de Cajazeiras",
    title: "Oficinas de tecnologia e inclusão digital",
    description: "Atividades introdutórias de informática e programação para ampliar o acesso dos estudantes às ferramentas digitais.",
    area: "Tecnologia",
    audience: "Estudantes do ensino fundamental",
    priority: "Média",
    status: "Pendente",
  },
  {
    id: "demand-3",
    schoolId: "school-2",
    schoolName: "Escola Estadual Modelo de Sousa",
    title: "Memória, cultura e patrimônio do sertão",
    description: "Projeto para registrar histórias da comunidade e valorizar a cultura e o patrimônio local.",
    area: "Cultura",
    audience: "Estudantes, famílias e comunidade",
    priority: "Média",
    status: "Pendente",
  },
  {
    id: "demand-4",
    schoolId: "school-3",
    schoolName: "Escola Municipal do Vale do Piancó",
    title: "Horta escolar e alimentação saudável",
    description: "Apoio para planejar uma horta pedagógica e atividades sobre alimentação e produção local.",
    area: "Saúde e alimentação",
    audience: "Estudantes e comunidade escolar",
    priority: "Baixa",
    status: "Pendente",
  },
];

let projects: Project[] = [
  {
    id: "project-1",
    iesId: "ies-1",
    iesName: "UFCG — Centro de Formação de Professores",
    title: "Água, ciência e comunidade no semiárido",
    description: "Ações de educação ambiental e experimentação científica sobre água e sustentabilidade junto às escolas da região.",
    area: "Meio ambiente",
    status: "Ativo",
  },
  {
    id: "project-2",
    iesId: "ies-2",
    iesName: "IFPB — Campus Sousa",
    title: "Tecnologia e inovação nas escolas do sertão",
    description: "Oficinas de inclusão digital, programação e criação de soluções para desafios da comunidade.",
    area: "Tecnologia",
    status: "Ativo",
  },
  {
    id: "project-3",
    iesId: "ies-4",
    iesName: "UFCG — Centro de Ciências Jurídicas e Sociais",
    title: "Cidadania e memória sertaneja",
    description: "Projeto de extensão para aproximar estudantes, escolas e comunidade por meio de ações de cidadania e valorização da memória local.",
    area: "Cultura e cidadania",
    status: "Ativo",
  },
];

let partnershipRequests: PartnershipRequest[] = [
  {
    id: "request-1",
    demandId: "demand-1",
    demandTitle: "Convivência com o semiárido e uso consciente da água",
    schoolId: "school-1",
    schoolName: "Escola Municipal Modelo de Cajazeiras",
    iesId: "ies-1",
    iesName: "UFCG — Centro de Formação de Professores",
    projectTitle: "Água, ciência e comunidade no semiárido",
    status: "PENDING",
  },
];

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("pt-BR");
}

export const api = {
  schools: async () => [...schools],
  ies: async () => [...iesInstitutions],
  demands: async (schoolId?: string, search?: string, area?: string, city?: string) =>
    demands.filter((demand) => {
      const matchesSchool = !schoolId || demand.schoolId === schoolId;
      const school = schools.find((item) => item.id === demand.schoolId);
      const haystack = normalize(
        `${demand.title} ${demand.description} ${demand.area} ${demand.schoolName}`,
      );
      return matchesSchool
        && (!search || haystack.includes(normalize(search)))
        && (!area || demand.area === area)
        && (!city || school?.city === city);
    }),
  projects: async (search?: string, area?: string) =>
    projects.filter((project) =>
      (!search || normalize(`${project.title} ${project.description} ${project.area}`).includes(normalize(search)))
      && (!area || project.area === area),
    ),
  createDemand: async (input: NewDemand) => {
    const school = schools.find((item) => item.id === input.schoolId);
    if (!school) throw new Error("Escola não encontrada.");
    const demand: Demand = {
      id: crypto.randomUUID(),
      schoolId: school.id,
      schoolName: school.name,
      title: input.title,
      description: input.description,
      area: input.area,
      audience: input.audience,
      priority: input.priority,
      status: "Pendente",
    };
    demands = [...demands, demand];
    return { ...demand };
  },
  createProject: async (input: NewProject) => {
    const ies = iesInstitutions.find((item) => item.id === input.iesId);
    if (!ies) throw new Error("Instituição não encontrada.");
    const project: Project = {
      id: crypto.randomUUID(),
      iesId: ies.id,
      iesName: ies.name,
      title: input.title,
      description: input.description,
      area: input.area,
      status: "Em análise",
    };
    projects = [...projects, project];
    return { ...project };
  },
  requests: async (schoolId: string) =>
    partnershipRequests.filter((item) => item.schoolId === schoolId).map((item) => ({ ...item })),
  requestsForIes: async (iesId: string) =>
    partnershipRequests.filter((item) => item.iesId === iesId).map((item) => ({ ...item })),
  createRequest: async (demandId: string, iesId: string) => {
    const demand = demands.find((item) => item.id === demandId);
    const ies = iesInstitutions.find((item) => item.id === iesId);
    if (!demand || !ies) throw new Error("Não foi possível localizar a demanda ou a instituição.");
    if (partnershipRequests.some((item) =>
      item.demandId === demandId && item.iesId === iesId && item.status === "PENDING",
    )) {
      throw new Error("Já existe uma solicitação pendente para esta demanda.");
    }

    const request: PartnershipRequest = {
      id: crypto.randomUUID(),
      demandId: demand.id,
      demandTitle: demand.title,
      schoolId: demand.schoolId,
      schoolName: demand.schoolName,
      iesId: ies.id,
      iesName: ies.name,
      projectTitle: "",
      status: "PENDING",
    };
    partnershipRequests = [...partnershipRequests, request];
    return { ...request };
  },
  respondToRequest: async (id: string, status: "ACCEPTED" | "DECLINED") => {
    const current = partnershipRequests.find((item) => item.id === id);
    if (!current) throw new Error("Solicitação não encontrada.");
    if (current.status !== "PENDING") throw new Error("Esta solicitação já foi respondida.");
    partnershipRequests = partnershipRequests.map((item) =>
      item.id === id ? { ...item, status } : item,
    );
    return { ...partnershipRequests.find((item) => item.id === id)! };
  },
};
