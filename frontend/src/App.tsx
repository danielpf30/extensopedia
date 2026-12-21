import { FormEvent, useEffect, useRef, useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate, useParams } from "react-router-dom";
import {
  api,
  Catalogs,
  Demand,
  Institution,
  NewDemand,
  NewProject,
  NewProjectUpdate,
  PartnershipRequest,
  Project,
  ProjectInterest,
  ProjectUpdate,
} from "./api";
import { filterProjects } from "./projectFilters";

function useLoad<T>(loader: () => Promise<T>, dependencies: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const reload = async () => {
    setLoading(true);
    setError("");
    try {
      setData(await loader());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível carregar os dados.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void reload();
  }, dependencies);

  return { data, error, loading, reload, setData };
}

type DemoProfile = { institution: Institution; type: "school" | "ies" };

function Header(props: {
  selectedProfile: DemoProfile | null;
  onSelectProfile: (profile: DemoProfile) => void;
  theme: "light" | "dark";
  onToggleTheme: (origin: { x: number; y: number }) => void;
}) {
  const navigate = useNavigate();
  const profileMenu = useRef<HTMLDetailsElement>(null);
  const profiles = useLoad(async () => {
    const [schools, ies] = await Promise.all([api.schools(), api.ies()]);
    return [
      ...schools.map((institution) => ({ institution, type: "school" as const })),
      ...ies.map((institution) => ({ institution, type: "ies" as const })),
    ];
  }, []);

  const selectProfile = (profile: DemoProfile) => {
    props.onSelectProfile(profile);
    profileMenu.current?.removeAttribute("open");
    navigate(profile.type === "school" ? "/escola" : "/ies");
  };

  return (
    <header className="topbar">
      <Link className="brand" to="/" aria-label="Extensopedia - página inicial">
        <span className="brand-mark">E</span>
        <span>Extensopedia</span>
      </Link>
      <div className="topbar-actions">
        <nav aria-label="Navegação principal">
          <NavLink to="/">Início</NavLink>
          <NavLink to="/projetos">Projetos</NavLink>
          <NavLink to="/publicacoes">Publicações</NavLink>
          <NavLink to="/escola">Área da Escola</NavLink>
          <NavLink to="/ies">Área da IES</NavLink>
        </nav>
        <button
          type="button"
          className="theme-toggle"
          aria-label={props.theme === "dark" ? "Ativar modo claro" : "Ativar modo escuro"}
          title={props.theme === "dark" ? "Modo claro" : "Modo escuro"}
          aria-pressed={props.theme === "dark"}
          onClick={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            props.onToggleTheme({
              x: rect.left + rect.width / 2,
              y: rect.top + rect.height / 2,
            });
          }}
        >
          <span aria-hidden="true">{props.theme === "dark" ? "☀" : "☾"}</span>
        </button>
        <details className="profile-menu" ref={profileMenu}>
          <summary className="profile-trigger">
            <span className="profile-trigger-icon" aria-hidden="true">◉</span>
            <span><small>PERFIL DE DEMONSTRAÇÃO</small><strong>{props.selectedProfile?.institution.name ?? "Selecionar perfil"}</strong></span>
            <span className="profile-trigger-arrow" aria-hidden="true">⌄</span>
          </summary>
          <div className="profile-dropdown">
            {profiles.loading && <p className="profile-menu-message">Carregando perfis...</p>}
            {profiles.error && <p className="profile-menu-message profile-menu-error" role="alert">{profiles.error} <button type="button" className="inline-button" onClick={() => void profiles.reload()}>Tentar novamente</button></p>}
            {profiles.data?.length === 0 && <p className="profile-menu-message">Nenhuma escola ou IES disponível.</p>}
            {profiles.data?.filter((profile) => profile.type === "school").length ? (
              <div className="profile-options">
                <span>ESCOLAS</span>
                {profiles.data.filter((profile) => profile.type === "school").map((profile) => (
                  <button type="button" key={`school-${profile.institution.id}`} onClick={() => selectProfile(profile)}>
                    <strong>{profile.institution.name}</strong><small>{profile.institution.city}/{profile.institution.state}</small>
                  </button>
                ))}
              </div>
            ) : null}
            {profiles.data?.filter((profile) => profile.type === "ies").length ? (
              <div className="profile-options">
                <span>INSTITUIÇÕES DE ENSINO SUPERIOR</span>
                {profiles.data.filter((profile) => profile.type === "ies").map((profile) => (
                  <button type="button" key={`ies-${profile.institution.id}`} onClick={() => selectProfile(profile)}>
                    <strong>{profile.institution.name}</strong><small>{profile.institution.city}/{profile.institution.state}</small>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </details>
      </div>
    </header>
  );
}

function App() {
  const [selectedProfile, setSelectedProfile] = useState<DemoProfile | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const savedTheme = localStorage.getItem("extensopedia-theme");
    if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });

  const toggleTheme = (origin: { x: number; y: number }) => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;
    const radius = Math.hypot(
      Math.max(origin.x, window.innerWidth - origin.x),
      Math.max(origin.y, window.innerHeight - origin.y),
    );

    root.style.setProperty("--theme-x", `${origin.x}px`);
    root.style.setProperty("--theme-y", `${origin.y}px`);
    root.style.setProperty("--theme-radius", `${radius}px`);

    const applyTheme = () => {
      root.dataset.theme = nextTheme;
      localStorage.setItem("extensopedia-theme", nextTheme);
      setTheme(nextTheme);
    };

    if ("startViewTransition" in document) {
      document.startViewTransition(applyTheme);
    } else {
      applyTheme();
    }
  };

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("extensopedia-theme", theme);
  }, [theme]);

  return (
    <>
      <Header
        selectedProfile={selectedProfile}
        onSelectProfile={setSelectedProfile}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
      <main>
        <Routes>
          <Route path="/" element={<Home profile={selectedProfile} />} />
          <Route path="/projetos" element={<ProjectDirectoryPage />} />
          <Route path="/publicacoes" element={<ProjectFeedPage />} />
          <Route path="/escola" element={<SchoolArea profile={selectedProfile?.type === "school" ? selectedProfile.institution : null} />} />
          <Route path="/ies" element={<IesArea profile={selectedProfile?.type === "ies" ? selectedProfile.institution : null} />} />
          <Route path="/projetos/:projectId" element={<ProjectDetailsPage profile={selectedProfile} />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer>Extensopedia · Conectando escolas e instituições de ensino superior</footer>
    </>
  );
}

function Home(props: { profile: DemoProfile | null }) {
  const projects = useLoad(() => api.projects());
  const featuredProjects = projects.data?.filter((project) =>
    props.profile?.type !== "ies" || project.iesId === props.profile.institution.id,
  );

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">EXTENSÃO QUE TRANSFORMA</span>
          <h1>Conhecimento que chega onde faz a diferença.</h1>
          <p>
            Uma ponte entre escolas públicas e instituições de ensino superior
            para transformar desafios em projetos colaborativos.
          </p>
          <div className="hero-actions">
            <Link className="button button-light" to="/escola">Sou de uma escola <span>→</span></Link>
            <Link className="button button-outline" to="/ies">Sou de uma IES <span>→</span></Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="art-card art-card-school"><span>ESCOLA</span><strong>Ideias que<br />nascem aqui.</strong><i>⌂</i></div>
          <div className="art-link">↗</div>
          <div className="art-card art-card-ies"><span>UNIVERSIDADE</span><strong>Conhecimento<br />em movimento.</strong><i>✳</i></div>
        </div>
      </section>
      <section className="featured-projects-section" aria-labelledby="featured-projects-title">
        <div className="featured-section-heading">
          <div><span className="eyebrow">PROJETOS QUE TRANSFORMAM</span><h2 id="featured-projects-title">Projetos em destaque</h2><p>Conheça iniciativas de extensão e acompanhe o impacto delas nas comunidades.</p></div>
          <Link className="text-link" to="/publicacoes">Ver últimas publicações <b>→</b></Link>
        </div>
        <LoadState loading={projects.loading} error={projects.error} onRetry={projects.reload} />
        {featuredProjects && featuredProjects.length > 0 && (
          <div className="featured-project-grid">
            {featuredProjects.map((project) => <ProjectHighlightCard key={project.id} project={project} />)}
          </div>
        )}
        {featuredProjects?.length === 0 && <p className="empty-state">Ainda não há projetos cadastrados para exibir.</p>}
      </section>
      <section className="intro-section">
        <div>
          <span className="eyebrow">PARCERIA COM PROPÓSITO</span>
          <h2>Juntos, fazemos acontecer.</h2>
        </div>
        <p>Encontre demandas, compartilhe conhecimento e acompanhe parcerias que aproximam a universidade da comunidade.</p>
      </section>
      <section className="choice-grid" aria-label="Escolha sua área">
        <AreaCard icon="⌂" label="PARA ESCOLAS" title="Sua escola tem um desafio?" description="Encontre projetos de extensão e acompanhe propostas de parceria recebidas." to="/escola" />
        <AreaCard icon="✳" label="PARA INSTITUIÇÕES DE ENSINO SUPERIOR" title="Leve conhecimento adiante." description="Descubra demandas escolares e inicie uma parceria com a comunidade." to="/ies" />
      </section>
    </div>
  );
}

function AreaCard(props: { icon: string; label: string; title: string; description: string; to: string }) {
  return (
    <Link className="area-card" to={props.to}>
      <span className="area-icon">{props.icon}</span>
      <span className="eyebrow">{props.label}</span>
      <h3>{props.title}</h3>
      <p>{props.description}</p>
      <span className="text-link">Acessar área <b>→</b></span>
    </Link>
  );
}

function ProjectDirectoryPage() {
  const navigate = useNavigate();
  const projects = useLoad(() => api.projects());
  const [search, setSearch] = useState("");
  const [areaId, setAreaId] = useState("");
  const [state, setState] = useState("");
  const [cityId, setCityId] = useState("");
  const [status, setStatus] = useState("available");

  const states = [...new Set(projects.data?.map((project) => project.state).filter(Boolean) ?? [])].sort();
  const cities = [...new Map(
    (projects.data ?? [])
      .filter((project) => (!state || project.state === state) && project.cityId !== null)
      .map((project) => [String(project.cityId), { id: String(project.cityId), name: project.city, state: project.state }]),
  ).values()].sort((first, second) => first.name.localeCompare(second.name, "pt-BR"));
  const areas = [...new Map(
    (projects.data ?? []).map((project) => [String(project.areaId), { id: project.areaId, name: project.area }]),
  ).values()].sort((first, second) => first.name.localeCompare(second.name, "pt-BR"));
  const statuses = [...new Map(
    (projects.data ?? []).map((project) => [project.statusCode, project.status]),
  ).entries()].sort((first, second) => first[1].localeCompare(second[1], "pt-BR"));
  const visibleProjects = projects.data && filterProjects(projects.data, {
    search,
    areaId,
    state,
    cityId,
    status,
  });

  return (
    <div className="workspace-page project-directory-page">
      <PageIntro eyebrow="OPORTUNIDADES DE EXTENSÃO" title="Projetos disponíveis" description="Explore iniciativas das instituições de ensino superior, filtre por área e localização e manifeste o interesse da sua escola." />
      <section className="workspace-panel">
        <div className="section-heading">
          <div><span className="eyebrow">CATÁLOGO DE PROJETOS</span><h2>Encontre uma iniciativa para sua escola</h2></div>
          {visibleProjects && <span className="count-badge">{visibleProjects.length} projetos</span>}
        </div>
        <label className="search-field"><span className="visually-hidden">Buscar projetos</span><span aria-hidden="true">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por título, descrição, área ou instituição" /></label>
        <div className="filter-row project-directory-filters">
          <label><span>Área de atuação</span><select value={areaId} onChange={(event) => setAreaId(event.target.value)}><option value="">Todas as áreas</option>{areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}</select></label>
          <label><span>Estado</span><select value={state} onChange={(event) => { setState(event.target.value); setCityId(""); }}><option value="">Todos os estados</option>{states.map((stateName) => <option key={stateName} value={stateName}>{stateName}</option>)}</select></label>
          <label><span>Cidade</span><select value={cityId} onChange={(event) => setCityId(event.target.value)}><option value="">Todas as cidades</option>{cities.map((city) => <option key={city.id} value={city.id}>{city.name}/{city.state}</option>)}</select></label>
          <label><span>Status</span><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="available">Disponíveis (abertos e ativos)</option><option value="all">Todos os status</option>{statuses.map(([code, name]) => <option key={code} value={code}>{name}</option>)}</select></label>
        </div>
        <LoadState loading={projects.loading} error={projects.error} onRetry={projects.reload} />
        {visibleProjects && <ProjectList items={visibleProjects} empty="Nenhum projeto encontrado com esses filtros." onView={(project) => navigate(`/projetos/${project.id}`)} />}
      </section>
    </div>
  );
}

function ProjectCoverArt(props: { project: Project; className?: string }) {
  return (
    <div className={`project-cover-art ${props.className || ""}`}>
      {props.project.coverImageId ? (
        <img src={api.projectCoverUrl(props.project.coverImageId)} alt={`Capa do projeto ${props.project.title}`} loading="lazy" />
      ) : (
        <div className="project-cover-placeholder" aria-hidden="true">
          <span className="cover-orbit cover-orbit-one" />
          <span className="cover-orbit cover-orbit-two" />
          <span className="cover-placeholder-icon">✳</span>
          <span className="cover-placeholder-label">{props.project.area}</span>
        </div>
      )}
    </div>
  );
}

function ProjectHighlightCard(props: { project: Project }) {
  return (
    <Link className="featured-project-card" to={`/projetos/${props.project.id}`}>
      <div className="featured-project-cover">
        <ProjectCoverArt project={props.project} />
        <span className="featured-project-label">EM DESTAQUE</span>
      </div>
      <div className="featured-project-content">
        <span className="tag">{props.project.area}</span>
        <h3>{props.project.title}</h3>
        <p className="card-meta">{props.project.iesName}</p>
        <p>{props.project.description}</p>
        <span className="text-link">Conhecer projeto <b>→</b></span>
      </div>
    </Link>
  );
}

function PageIntro(props: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="page-intro">
      <span className="eyebrow">{props.eyebrow}</span>
      <h1>{props.title}</h1>
      <p>{props.description}</p>
    </div>
  );
}

function LoadState(props: { loading: boolean; error: string; onRetry: () => void }) {
  if (props.loading) return <p className="notice" role="status">Carregando informações...</p>;
  if (props.error) {
    return <div className="notice notice-error" role="alert">{props.error} <button className="inline-button" onClick={props.onRetry}>Tentar novamente</button></div>;
  }
  return null;
}

function SchoolArea(props: { profile: Institution | null }) {
  const catalogs = useLoad(() => api.catalogs());
  const schoolId = props.profile?.id ?? "";
  const demands = useLoad(() => api.demands(schoolId), [schoolId]);
  const requests = useLoad(() => schoolId ? api.requests(schoolId) : Promise.resolve([]), [schoolId]);
  const [selectedDemand, setSelectedDemand] = useState<Demand | null>(null);
  const [showDemandForm, setShowDemandForm] = useState(false);
  const [feedback, setFeedback] = useState("");
  const school = props.profile;
  const openDemands = demands.data?.filter((demand) => demand.statusCode.toUpperCase() === "PENDENTE");

  const respond = async (item: PartnershipRequest, status: "ACCEPTED" | "DECLINED") => {
    try {
      await api.respondToRequest(item.id, status);
      await requests.reload();
      setFeedback(`Solicitação ${status === "ACCEPTED" ? "aceita" : "recusada"} com sucesso.`);
    } catch (reason) {
      setFeedback(reason instanceof Error ? reason.message : "Não foi possível responder à solicitação.");
    }
  };

  const createDemand = async (input: Omit<NewDemand, "schoolId">) => {
    try {
      await api.createDemand({ ...input, schoolId });
      await demands.reload();
      setShowDemandForm(false);
      setFeedback("Demanda cadastrada com sucesso.");
    } catch (reason) {
      setFeedback(reason instanceof Error ? reason.message : "Não foi possível cadastrar a demanda.");
    }
  };

  return (
    <div className="workspace-page">
      <PageIntro eyebrow="ESPAÇO DA ESCOLA" title="Sua comunidade, novas possibilidades." description="Acompanhe as demandas da sua escola e converse com instituições interessadas em colaborar." />
      <section className="workspace-panel">
        {!school && <p className="notice profile-required-notice">Para acessar a área da escola, selecione um perfil de escola no botão <strong>Selecionar perfil</strong>, no canto superior direito.</p>}
        {school && (
          <>
            <div className="selected-institution"><span className="institution-icon">⌂</span><div><span className="eyebrow">ESCOLA SELECIONADA</span><h2>{school.name}</h2><p>{school.city}/{school.state}</p></div></div>
            <div className="section-heading"><div><span className="eyebrow">ACOMPANHAMENTO</span><h2>Demandas em aberto</h2></div><div className="heading-actions"><span className="count-badge">{openDemands?.length ?? 0}</span><Link className="button button-muted button-small" to="/projetos">Explorar projetos</Link><button className="button button-primary button-small" onClick={() => setShowDemandForm((visible) => !visible)}>{showDemandForm ? "Fechar formulário" : "Cadastrar demanda"}</button></div></div>
            <LoadState loading={catalogs.loading} error={catalogs.error} onRetry={catalogs.reload} />
            {showDemandForm && catalogs.data && <NewDemandForm catalogs={catalogs.data} onSubmit={createDemand} onCancel={() => setShowDemandForm(false)} />}
            <LoadState loading={demands.loading} error={demands.error} onRetry={demands.reload} />
            {demands.data && <DemandList items={openDemands ?? []} empty="Esta escola não possui demandas em aberto." onView={setSelectedDemand} />}
            {feedback && <p className={feedback.includes("sucesso") ? "notice notice-success" : "notice notice-error"} role="status">{feedback}</p>}
            <div className="section-heading requests-heading"><div><span className="eyebrow">PARCERIAS</span><h2>Solicitações recebidas</h2></div><span className="count-badge">{requests.data?.filter((item) => item.status === "PENDING").length ?? 0} pendentes</span></div>
            <LoadState loading={requests.loading} error={requests.error} onRetry={requests.reload} />
            {requests.data && <RequestList items={requests.data} onRespond={respond} />}
          </>
        )}
      </section>
      {selectedDemand && <DemandDetails item={selectedDemand} onClose={() => setSelectedDemand(null)} />}
    </div>
  );
}

function IesArea(props: { profile: Institution | null }) {
  const navigate = useNavigate();
  const catalogs = useLoad(() => api.catalogs());
  const iesId = props.profile?.id ?? "";
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [search, setSearch] = useState("");
  const [demandArea, setDemandArea] = useState("");
  const [demandCityId, setDemandCityId] = useState("");
  const [projectSearch, setProjectSearch] = useState("");
  const [projectArea, setProjectArea] = useState("");
  const [activeIesSection, setActiveIesSection] = useState<"demands" | "projects">("demands");
  const demands = useLoad(() => api.demands(undefined, search, demandArea, demandCityId), [search, demandArea, demandCityId]);
  const projects = useLoad(() => api.projects());
  const requests = useLoad(() => iesId ? api.requestsForIes(iesId) : Promise.resolve([]), [iesId]);
  const [feedback, setFeedback] = useState("");
  const [selectedDemand, setSelectedDemand] = useState<Demand | null>(null);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const ies = props.profile;
  const iesProjects = projects.data?.filter((project) => project.iesId === iesId) ?? [];
  const openDemands = demands.data?.filter((demand) => demand.statusCode.toUpperCase() === "PENDENTE");
  const visibleProjects = iesProjects.filter((project) =>
    (!projectSearch || normalizeText(`${project.title} ${project.description} ${project.area}`).includes(normalizeText(projectSearch)))
    && (!projectArea || String(project.areaId) === projectArea),
  );

  useEffect(() => {
    setSelectedProjectId("");
    setFeedback("");
  }, [iesId]);

  const sendRequest = async (demand: Demand) => {
    if (!iesId) {
      setFeedback("Selecione sua instituição antes de iniciar uma parceria.");
      return;
    }
    if (!iesProjects.some((project) => project.id === selectedProjectId)) {
      setFeedback("Cadastre ou selecione um projeto da sua instituição antes de iniciar a parceria.");
      return;
    }
    try {
      await api.createRequest(demand.id, selectedProjectId);
      await requests.reload();
      setActiveIesSection("demands");
      setFeedback(`Solicitação enviada para ${demand.schoolName}.`);
    } catch (reason) {
      setFeedback(reason instanceof Error ? reason.message : "Não foi possível enviar a solicitação.");
    }
  };

  const createProject = async (input: Omit<NewProject, "iesId">) => {
    try {
      const project = await api.createProject({ ...input, iesId });
      await projects.reload();
      setSelectedProjectId(project.id);
      setShowProjectForm(false);
      setActiveIesSection("projects");
      setFeedback("Projeto cadastrado com sucesso e enviado para análise.");
    } catch (reason) {
      setFeedback(reason instanceof Error ? reason.message : "Não foi possível cadastrar o projeto.");
    }
  };

  return (
    <div className="workspace-page">
      <PageIntro eyebrow="ESPAÇO DA IES" title="Conhecimento que se conecta." description="Descubra desafios das escolas, consulte projetos e inicie parcerias com impacto real." />
      <section className="workspace-panel">
        {!ies && <p className="notice profile-required-notice">Para acessar a área da IES, selecione um perfil de instituição de ensino superior no botão <strong>Selecionar perfil</strong>, no canto superior direito.</p>}
        {ies && <div className="selected-banner"><span className="institution-icon">✳</span><div><span className="eyebrow">IES SELECIONADA</span><strong>{ies.name}</strong><span>{ies.city}/{ies.state}</span></div></div>}
        {ies && <>
          <LoadState loading={catalogs.loading} error={catalogs.error} onRetry={catalogs.reload} />
          <div className="section-heading ies-work-heading"><div><span className="eyebrow">ÁREA DE TRABALHO</span><h2>O que você deseja acompanhar?</h2><p>Consulte oportunidades das escolas ou veja os projetos de extensão.</p></div></div>
          <div className="ies-section-tabs" role="group" aria-label="Conteúdo da instituição">
          <button id="ies-demands-tab" type="button" aria-pressed={activeIesSection === "demands"} aria-controls="ies-demands-panel" className={activeIesSection === "demands" ? "ies-section-tab active" : "ies-section-tab"} onClick={() => setActiveIesSection("demands")}>
            Demandas em aberto <span>{openDemands?.length ?? 0}</span>
          </button>
          <button id="ies-projects-tab" type="button" aria-pressed={activeIesSection === "projects"} aria-controls="ies-projects-panel" className={activeIesSection === "projects" ? "ies-section-tab active" : "ies-section-tab"} onClick={() => setActiveIesSection("projects")}>
            Projetos de extensão <span>{iesProjects.length}</span>
          </button>
          </div>
          {activeIesSection === "demands" && (
            <section id="ies-demands-panel" aria-labelledby="ies-demands-tab">
            <div className="section-heading"><div><span className="eyebrow">OPORTUNIDADES DE PARCERIA</span><h2>Demandas das escolas</h2></div></div>
            <div className="partnership-project-picker">
              <div><strong>Qual projeto deseja propor?</strong><p>Selecione um projeto da sua instituição para vinculá-lo ao enviar uma solicitação de parceria.</p></div>
              {iesProjects.length > 0 ? (
                <label className="picker"><span>PROJETO DA SUA INSTITUIÇÃO</span><select value={selectedProjectId} onChange={(event) => setSelectedProjectId(event.target.value)}><option value="">Selecione um projeto</option>{iesProjects.map((project) => <option key={project.id} value={project.id}>{project.title}</option>)}</select></label>
              ) : (
                <p className="notice">Ainda não há projetos cadastrados. <button type="button" className="inline-button" onClick={() => { setActiveIesSection("projects"); setShowProjectForm(true); }}>Cadastre um projeto</button> para começar uma parceria.</p>
              )}
            </div>
            <label className="search-field"><span className="visually-hidden">Buscar demandas</span><span aria-hidden="true">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por tema, escola ou palavra-chave" /></label>
            <div className="filter-row">
              <label><span>Área temática</span><select value={demandArea} onChange={(event) => setDemandArea(event.target.value)}><option value="">Todas as áreas</option>{catalogs.data?.areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}</select></label>
              <label><span>Cidade</span><select value={demandCityId} onChange={(event) => setDemandCityId(event.target.value)}><option value="">Todas as cidades</option>{catalogs.data?.cities.map((city) => <option key={city.id} value={city.id}>{city.name}/{city.state}</option>)}</select></label>
            </div>
            <LoadState loading={demands.loading} error={demands.error} onRetry={demands.reload} />
            {demands.data && <DemandList items={openDemands ?? []} empty="Nenhuma demanda em aberto encontrada. Tente alterar os filtros." onRequest={sendRequest} onView={setSelectedDemand} />}
            </section>
          )}
          {activeIesSection === "projects" && (
            <section id="ies-projects-panel" aria-labelledby="ies-projects-tab">
            <div className="section-heading"><div><span className="eyebrow">ACOMPANHAMENTO DAS INICIATIVAS</span><h2>Projetos de extensão em andamento</h2></div>{ies && <button className="button button-primary button-small" onClick={() => setShowProjectForm((visible) => !visible)}>{showProjectForm ? "Fechar formulário" : "Cadastrar projeto"}</button>}</div>
            {showProjectForm && catalogs.data && <NewProjectForm catalogs={catalogs.data} onSubmit={createProject} onCancel={() => setShowProjectForm(false)} />}
            <label className="search-field"><span className="visually-hidden">Buscar projetos</span><span aria-hidden="true">⌕</span><input value={projectSearch} onChange={(event) => setProjectSearch(event.target.value)} placeholder="Buscar projetos por tema ou palavra-chave" /></label>
            <label className="filter-single"><span>Área do projeto</span><select value={projectArea} onChange={(event) => setProjectArea(event.target.value)}><option value="">Todas as áreas</option>{catalogs.data?.areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}</select></label>
            <LoadState loading={projects.loading} error={projects.error} onRetry={projects.reload} />
            {visibleProjects && <ProjectList items={visibleProjects} empty="Nenhum projeto encontrado para estes filtros." onView={(project) => navigate(`/projetos/${project.id}`)} />}
            </section>
          )}
          {feedback && <p className={feedback.includes("enviada") || feedback.includes("sucesso") ? "notice notice-success" : "notice notice-error"} role="status">{feedback}</p>}
          <section className="ies-requests-section" aria-labelledby="ies-requests-title">
            <div className="section-heading requests-heading">
              <div><span className="eyebrow">ACOMPANHAMENTO</span><h2 id="ies-requests-title">Minhas solicitações de parceria</h2><p>Acompanhe as respostas das escolas às propostas enviadas.</p></div>
              <span className="count-badge">{requests.data?.filter((item) => item.status === "PENDING").length ?? 0} pendentes</span>
            </div>
            <LoadState loading={requests.loading} error={requests.error} onRetry={requests.reload} />
            {requests.data && <SentRequestList items={requests.data} />}
          </section>
        </>}
      </section>
      {selectedDemand && <DemandDetails item={selectedDemand} onClose={() => setSelectedDemand(null)} onRequest={(item) => { void sendRequest(item); setSelectedDemand(null); }} />}
    </div>
  );
}

function ProjectFeedPage() {
  const updates = useLoad(() => api.projectUpdatesFeed());
  const [sort, setSort] = useState<"featured" | "recent">("recent");
  const featuredUpdates = updates.data
    ? Array.from(updates.data.reduce((latestByProject, item) => {
      if (!latestByProject.has(item.projectId)) latestByProject.set(item.projectId, item);
      return latestByProject;
    }, new Map<string, ProjectUpdate>()).values())
    : undefined;
  const feedItems = sort === "recent"
    ? updates.data
    : featuredUpdates;

  return (
    <div className="workspace-page project-feed-page">
      <PageIntro eyebrow="COMUNIDADE DE EXTENSÃO" title="Últimas publicações" description="Acompanhe atividades, conquistas e novidades compartilhadas pelas equipes dos projetos." />
      <section className="workspace-panel">
        <div className="feed-page-heading">
          <div><span className="eyebrow">FEED DA COMUNIDADE</span><h2>O que está acontecendo</h2></div>
          <div className="feed-sort-control" role="group" aria-label="Ordenar publicações">
            <button type="button" className={sort === "featured" ? "active" : ""} aria-pressed={sort === "featured"} onClick={() => setSort("featured")}>Destaques</button>
            <button type="button" className={sort === "recent" ? "active" : ""} aria-pressed={sort === "recent"} onClick={() => setSort("recent")}>Mais recentes</button>
          </div>
        </div>
        <p className="feed-note">As publicações são públicas e aparecem para todos os perfis. Todos os projetos cadastrados aparecem como destaque nesta versão. “Destaques” mostra a publicação mais recente de cada projeto; “Mais recentes” mostra todas em ordem cronológica. Curtidas e compartilhamentos serão ativados em uma próxima etapa.</p>
        <LoadState loading={updates.loading} error={updates.error} onRetry={updates.reload} />
        {feedItems && <ProjectUpdateFeed items={feedItems} showProjectInfo />}
      </section>
    </div>
  );
}

function ProjectDetailsPage(props: { profile: DemoProfile | null }) {
  const { projectId = "" } = useParams();
  const project = useLoad(() => api.project(projectId), [projectId]);
  const updates = useLoad(() => api.projectUpdates(projectId), [projectId]);

  const publishUpdate = async (input: NewProjectUpdate) => {
    await api.createProjectUpdate(projectId, input);
    await updates.reload();
  };

  if (project.loading) {
    return <div className="workspace-page"><p className="notice" role="status">Carregando projeto...</p></div>;
  }
  if (project.error || !project.data) {
    return (
      <div className="workspace-page">
        <p className="notice notice-error" role="alert">{project.error || "Projeto não encontrado."}</p>
        <Link className="button button-muted" to="/ies">Voltar aos projetos</Link>
      </div>
    );
  }
  const item = project.data;
  const ownsProject = props.profile?.type === "ies" && item.iesId === props.profile.institution.id;
  const projectIsAvailable = ["ABERTO", "ATIVO"].includes(item.statusCode);
  const backLink = ownsProject ? "/ies" : "/publicacoes";
  const updateCover = async (image: File) => {
    await api.updateProjectCover(projectId, image);
    await project.reload();
  };
  return (
    <div className="project-page">
      <Link className="project-back-link" to={backLink}>{ownsProject ? "← Voltar aos projetos" : "← Voltar às publicações"}</Link>
      <section className="project-cover">
        <ProjectCoverArt project={item} className="project-cover-background" />
        <div className="project-cover-shade" />
        <div className="project-cover-copy">
          <span className="eyebrow">{item.area} · {item.activityType}</span>
          <span className={`status ${item.status === "Ativo" ? "status-accepted" : "status-pending"}`}>{item.status}</span>
          <h1>{item.title}</h1>
          <p>{item.iesName}</p>
          {ownsProject && <ProjectCoverUploader onUpload={updateCover} hasCover={Boolean(item.coverImageId)} />}
        </div>
        <span className="project-cover-symbol" aria-hidden="true">✳</span>
      </section>

      <div className="project-layout">
        <section className="project-feed" aria-label="Atualizações do projeto">
          <div className="feed-heading">
            <div><span className="eyebrow">DIÁRIO DE BORDO</span><h2>Novidades do projeto</h2></div>
            <span className="count-badge">{updates.data?.length ?? 0} publicações</span>
          </div>
          {ownsProject && <ProjectUpdateComposer authorName={item.coordinatorName} onSubmit={publishUpdate} />}
          <LoadState loading={updates.loading} error={updates.error} onRetry={updates.reload} />
          {updates.data && <ProjectUpdateFeed items={updates.data} />}
        </section>

        <aside className="project-sidebar">
          <section className="project-info-card">
            <span className="eyebrow">SOBRE O PROJETO</span>
            <p>{item.description}</p>
            {item.goals && <div className="project-info-row"><strong>Objetivos</strong><span>{item.goals}</span></div>}
            <div className="project-info-row"><strong>Metodologia</strong><span>{item.methodology || "Não informado"}</span></div>
            <div className="project-info-row"><strong>Equipe responsável</strong><span>{item.team || item.coordinatorName}</span></div>
            <div className="project-info-row"><strong>Recursos disponíveis</strong><span>{item.resources || "Não informado"}</span></div>
            {item.audience && <div className="project-info-row"><strong>Público participante</strong><span>{item.audience}</span></div>}
            <div className="project-info-row"><strong>Coordenação</strong><span>{item.coordinatorName}</span></div>
            <div className="project-info-row"><strong>Período</strong><span>{formatProjectPeriod(item.startDate, item.endDate)}</span></div>
            <div className="project-info-row"><strong>Localização</strong><span>{item.city}/{item.state}</span></div>
            {item.schoolSlots !== null && <div className="project-info-row"><strong>Vagas para escolas</strong><span>{item.schoolSlots}</span></div>}
          </section>
          {props.profile?.type === "school" && <ProjectInterestButton projectId={projectId} schoolId={props.profile.institution.id} available={projectIsAvailable} />}
          {ownsProject && <ProjectInterestManager projectId={projectId} />}
          <section className="project-info-card project-community-card">
            <span className="project-community-icon" aria-hidden="true">↗</span>
            <h3>Uma iniciativa em movimento</h3>
            <p>Acompanhe os registros e as conquistas compartilhadas pela equipe do projeto.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}

function ProjectInterestButton(props: { projectId: string; schoolId: string; available: boolean }) {
  const interests = useLoad(
    () => api.projectInterests(props.projectId, props.schoolId),
    [props.projectId, props.schoolId],
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const interest = interests.data?.[0];

  const expressInterest = async () => {
    setSubmitting(true);
    setError("");
    try {
      await api.createProjectInterest(props.projectId, props.schoolId);
      await interests.reload();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível registrar o interesse.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="project-info-card project-interest-card">
      <span className="eyebrow">PARA ESCOLAS</span>
      <h3>Tem interesse neste projeto?</h3>
      {!props.available && <p>Este projeto não está recebendo novas manifestações de interesse.</p>}
      {props.available && interests.loading && <p role="status">Verificando seu interesse...</p>}
      {props.available && interests.error && <LoadState loading={false} error={interests.error} onRetry={interests.reload} />}
      {props.available && interest && <p className="interest-status">Sua manifestação está <strong>{interestStatusLabel(interest.statusCode).toLowerCase()}</strong>.</p>}
      {props.available && !interests.loading && !interests.error && !interest && (
        <button className="button button-primary button-small" type="button" onClick={() => void expressInterest()} disabled={submitting}>
          {submitting ? "Enviando..." : "Tenho interesse"}
        </button>
      )}
      {error && <p className="notice notice-error" role="alert">{error}</p>}
    </section>
  );
}

function ProjectInterestManager(props: { projectId: string }) {
  const interests = useLoad(() => api.projectInterests(props.projectId), [props.projectId]);
  const [error, setError] = useState("");

  const respond = async (interest: ProjectInterest, statusCode: "ACEITA" | "RECUSADA") => {
    setError("");
    try {
      await api.respondProjectInterest(props.projectId, interest.id, statusCode);
      await interests.reload();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível responder à manifestação.");
    }
  };

  return (
    <section className="project-info-card project-interest-manager">
      <span className="eyebrow">INTERESSE DAS ESCOLAS</span>
      <h3>Manifestações recebidas</h3>
      <LoadState loading={interests.loading} error={interests.error} onRetry={interests.reload} />
      {interests.data?.length === 0 && <p>Nenhuma escola manifestou interesse ainda.</p>}
      {interests.data && interests.data.length > 0 && (
        <ul className="project-interest-list">
          {interests.data.map((interest) => (
            <li key={interest.id}>
              <strong>{interest.schoolName}</strong>
              <span className={`status ${interest.statusCode === "ACEITA" ? "status-accepted" : interest.statusCode === "RECUSADA" ? "status-declined" : "status-pending"}`}>{interestStatusLabel(interest.statusCode)}</span>
              {interest.statusCode === "PENDENTE" && <div className="card-actions"><button className="button button-primary button-small" type="button" onClick={() => void respond(interest, "ACEITA")}>Aceitar</button><button className="button button-muted button-small" type="button" onClick={() => void respond(interest, "RECUSADA")}>Recusar</button></div>}
            </li>
          ))}
        </ul>
      )}
      {error && <p className="notice notice-error" role="alert">{error}</p>}
    </section>
  );
}

function interestStatusLabel(status: ProjectInterest["statusCode"]) {
  return { PENDENTE: "Pendente", ACEITA: "Aceita", RECUSADA: "Recusada" }[status];
}

function ProjectUpdateComposer(props: { authorName: string; onSubmit: (input: NewProjectUpdate) => Promise<void> }) {
  const [authorName, setAuthorName] = useState(props.authorName);
  const [text, setText] = useState("");
  const [image, setImage] = useState<File | undefined>();
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!image) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(image);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await props.onSubmit({ authorName, text, image });
      setText("");
      setImage(undefined);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível publicar a atualização.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="update-composer" onSubmit={submit}>
      <div className="composer-heading"><span className="composer-avatar" aria-hidden="true">{authorName.trim().charAt(0).toUpperCase() || "E"}</span><div><strong>Compartilhe um avanço</strong><span>Conte à comunidade o que está acontecendo</span></div></div>
      <label className="visually-hidden" htmlFor="update-author">Seu nome</label>
      <input id="update-author" className="composer-author" value={authorName} onChange={(event) => setAuthorName(event.target.value)} placeholder="Seu nome" required maxLength={120} />
      <label className="visually-hidden" htmlFor="update-text">Texto da atualização</label>
      <textarea id="update-text" value={text} onChange={(event) => setText(event.target.value)} placeholder="Compartilhe uma atividade, conquista ou novidade..." required maxLength={2000} rows={4} />
      {previewUrl && <div className="composer-image-preview"><img src={previewUrl} alt="Prévia da foto que será publicada" /><button type="button" className="inline-button" onClick={() => setImage(undefined)}>Remover foto</button></div>}
      <div className="composer-actions">
        <label className="button button-muted button-small upload-button">＋ Adicionar foto<input type="file" accept="image/png,image/jpeg" onChange={(event) => { setImage(event.target.files?.[0]); event.currentTarget.value = ""; }} /></label>
        <button className="button button-primary button-small" type="submit" disabled={submitting}>{submitting ? "Publicando..." : "Publicar atualização"}</button>
      </div>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
    </form>
  );
}

function ProjectUpdateFeed(props: { items: ProjectUpdate[]; showProjectInfo?: boolean }) {
  if (props.items.length === 0) {
    return <p className="empty-state">Ainda não há atualizações para exibir.</p>;
  }
  return (
    <div className="update-list">
      {props.items.map((item) => (
        <article className="update-card" key={item.id}>
          <div className="update-author">
            <span className="composer-avatar" aria-hidden="true">{item.authorName.trim().charAt(0).toUpperCase() || "E"}</span>
            <div><strong>{item.authorName}</strong><time dateTime={item.createdAt}>{formatUpdateDate(item.createdAt)}</time></div>
          </div>
          {props.showProjectInfo && (
            <Link className="update-project-link" to={`/projetos/${item.projectId}`}>
              {item.projectCoverImageId
                ? <img className="update-project-icon" src={api.projectCoverUrl(item.projectCoverImageId)} alt={`Capa do projeto ${item.projectTitle}`} />
                : <span className="update-project-icon update-project-placeholder" aria-hidden="true">✳</span>}
              <span className="update-project-copy"><strong>{item.projectTitle}</strong><span>{item.iesName}</span></span>
            </Link>
          )}
          <p>{item.text}</p>
          {item.imageId && <img className="update-image" src={api.projectImageUrl(item.imageId)} alt={`Foto publicada por ${item.authorName}`} loading="lazy" />}
          <div className="update-social-actions" aria-label="Interações (em breve)">
            <button type="button" disabled title="Curtidas estarão disponíveis em breve">♡ Curtir</button>
            <button type="button" disabled title="Compartilhamentos estarão disponíveis em breve">↗ Compartilhar</button>
          </div>
        </article>
      ))}
    </div>
  );
}

function formatUpdateDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function formatProjectPeriod(start: string | null, end: string | null) {
  const format = (value: string) => new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
  if (start && end) return `${format(start)} a ${format(end)}`;
  if (start) return `A partir de ${format(start)}`;
  if (end) return `Até ${format(end)}`;
  return "Não informado";
}

function DemandList(props: { items: Demand[]; empty: string; onRequest?: (item: Demand) => void; onView: (item: Demand) => void }) {
  if (props.items.length === 0) return <p className="empty-state">{props.empty}</p>;
  return (
    <div className="cards-list">
      {props.items.map((item) => (
        <article className="content-card" key={item.id}>
          <div className="card-topline"><span className="tag">{item.area}</span><span className={`priority priority-${item.priority.toLowerCase()}`}>{item.priority}</span></div>
          <h3>{item.title}</h3>
          <p className="card-meta">{item.schoolName} · {item.status}</p>
          <p>{item.description}</p>
          <p className="card-meta">Público: {item.audience}</p>
          <button className="button button-muted button-small" onClick={() => props.onView(item)}>Ver detalhes</button>
          {props.onRequest && <button className="button button-primary button-small" onClick={() => props.onRequest?.(item)}>Tenho interesse <span>→</span></button>}
        </article>
      ))}
    </div>
  );
}

function RequestList(props: { items: PartnershipRequest[]; onRespond: (item: PartnershipRequest, status: "ACCEPTED" | "DECLINED") => void }) {
  if (props.items.length === 0) return <p className="empty-state">Nenhuma solicitação recebida até agora.</p>;
  return (
    <div className="cards-list">
      {props.items.map((item) => (
        <article className="content-card request-card" key={item.id}>
          <div className="card-topline"><span className="tag">SOLICITAÇÃO DE PARCERIA</span><span className={`status status-${item.status.toLowerCase()}`}>{statusLabel(item.status)}</span></div>
          <h3>{item.projectTitle || item.demandTitle}</h3>
          <p>{item.iesName} demonstrou interesse em colaborar com a demanda “{item.demandTitle}”.</p>
          {item.status === "PENDING" && <div className="card-actions"><button className="button button-primary button-small" onClick={() => props.onRespond(item, "ACCEPTED")}>Aceitar</button><button className="button button-muted button-small" onClick={() => props.onRespond(item, "DECLINED")}>Recusar</button></div>}
        </article>
      ))}
    </div>
  );
}

function SentRequestList(props: { items: PartnershipRequest[] }) {
  if (props.items.length === 0) return <p className="empty-state">Você ainda não enviou solicitações de parceria.</p>;
  return (
    <div className="cards-list">
      {props.items.map((item) => (
        <article className="content-card" key={item.id}>
          <div className="card-topline"><span className="tag">SOLICITAÇÃO DE PARCERIA</span><span className={`status status-${item.status.toLowerCase()}`}>{statusLabel(item.status)}</span></div>
          <h3>{item.demandTitle}</h3>
          <p className="card-meta">{item.schoolName}</p>
          {item.projectTitle && <p>Projeto relacionado: {item.projectTitle}</p>}
        </article>
      ))}
    </div>
  );
}

function ProjectList(props: { items: Project[]; empty: string; onView: (item: Project) => void }) {
  if (props.items.length === 0) return <p className="empty-state">{props.empty}</p>;
  return (
    <div className="cards-list project-list">
      {props.items.map((item) => (
        <article className="content-card" key={item.id}>
          <ProjectCoverArt project={item} className="project-list-cover" />
          <div className="card-topline"><span className="tag">{item.area}</span><span className={`status ${item.statusCode === "ATIVO" ? "status-accepted" : "status-pending"}`}>{item.status}</span></div>
          <h3>{item.title}</h3>
          <p className="card-meta">{item.iesName} · {item.city}/{item.state}</p>
          <p>{item.description}</p>
          <p className="card-meta">Período: {formatProjectPeriod(item.startDate, item.endDate)}</p>
          <button className="button button-muted button-small" onClick={() => props.onView(item)}>Ver detalhes</button>
        </article>
      ))}
    </div>
  );
}

function NewDemandForm(props: { catalogs: Catalogs; onSubmit: (input: Omit<NewDemand, "schoolId">) => Promise<void>; onCancel: () => void }) {
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await props.onSubmit({
      title: String(form.get("title")),
      description: String(form.get("description")),
      areaId: Number(form.get("areaId")),
      activityTypeId: Number(form.get("activityTypeId")),
      audience: String(form.get("audience")),
      audienceSize: Number(form.get("audienceSize")),
      priorityId: Number(form.get("priorityId")),
      contactName: String(form.get("contactName")),
      contactEmail: String(form.get("contactEmail")),
    });
  };

  return (
    <form className="entry-form" onSubmit={submit}>
      <h3>Nova demanda escolar</h3>
      <label>Título<input name="title" required maxLength={120} /></label>
      <label>Descrição<textarea name="description" required rows={3} maxLength={1000} /></label>
      <div className="form-grid">
        <label>Área<select name="areaId" required><option value="">Selecione</option>{props.catalogs.areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}</select></label>
        <label>Tipo de atividade<select name="activityTypeId" required><option value="">Selecione</option>{props.catalogs.activityTypes.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}</select></label>
        <label>Prioridade<select name="priorityId" required><option value="">Selecione</option>{props.catalogs.priorities.map((priority) => <option key={priority.id} value={priority.id}>{priority.name}</option>)}</select></label>
        <label className="form-wide">Público-alvo<input name="audience" required maxLength={200} /></label>
        <label>Quantidade de pessoas<input name="audienceSize" type="number" min={1} required /></label>
        <label>Nome do contato<input name="contactName" required maxLength={150} /></label>
        <label className="form-wide">E-mail do contato<input name="contactEmail" type="email" required maxLength={254} /></label>
      </div>
      <div className="card-actions"><button className="button button-primary" type="submit">Publicar demanda</button><button className="button button-muted" type="button" onClick={props.onCancel}>Cancelar</button></div>
    </form>
  );
}

function NewProjectForm(props: { catalogs: Catalogs; onSubmit: (input: Omit<NewProject, "iesId">) => Promise<void>; onCancel: () => void }) {
  const [coverImage, setCoverImage] = useState<File | undefined>();
  const [coverPreview, setCoverPreview] = useState("");

  useEffect(() => {
    if (!coverImage) {
      setCoverPreview("");
      return;
    }
    const url = URL.createObjectURL(coverImage);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverImage]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const schoolSlots = String(form.get("schoolSlots") ?? "");
    const cityId = String(form.get("cityId") ?? "");
    await props.onSubmit({
      title: String(form.get("title")),
      description: String(form.get("description")),
      areaId: Number(form.get("areaId")),
      activityTypeId: Number(form.get("activityTypeId")),
      coordinatorName: String(form.get("coordinatorName")),
      goals: String(form.get("goals") ?? ""),
      methodology: String(form.get("methodology") ?? ""),
      team: String(form.get("team") ?? ""),
      resources: String(form.get("resources") ?? ""),
      audience: String(form.get("audience") ?? ""),
      schoolSlots: schoolSlots ? Number(schoolSlots) : null,
      cityId: cityId ? Number(cityId) : null,
      startDate: String(form.get("startDate") ?? "") || null,
      endDate: String(form.get("endDate") ?? "") || null,
      coverImage,
    });
  };

  return (
    <form className="entry-form" onSubmit={submit}>
      <h3>Nova proposta de projeto</h3>
      <label>Título<input name="title" required maxLength={120} /></label>
      <label>Resumo<textarea name="description" required rows={3} maxLength={1000} /></label>
      <div className="form-grid">
        <label>Área<select name="areaId" required><option value="">Selecione</option>{props.catalogs.areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}</select></label>
        <label>Tipo de atividade<select name="activityTypeId" required><option value="">Selecione</option>{props.catalogs.activityTypes.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}</select></label>
        <label>Cidade de atuação<select name="cityId"><option value="">Selecione</option>{props.catalogs.cities.map((city) => <option key={city.id} value={city.id}>{city.name}/{city.state}</option>)}</select></label>
        <label>Público-alvo<input name="audience" maxLength={200} /></label>
        <label>Data de início<input name="startDate" type="date" /></label>
        <label>Data de término<input name="endDate" type="date" /></label>
        <label>Vagas para escolas<input name="schoolSlots" type="number" min={1} /></label>
        <label>Nome do(a) coordenador(a)<input name="coordinatorName" required maxLength={160} /></label>
        <label className="form-wide">Objetivos<textarea name="goals" rows={3} /></label>
        <label className="form-wide">Metodologia<textarea name="methodology" rows={3} /></label>
        <label className="form-wide">Equipe responsável<textarea name="team" rows={3} placeholder="Informe os integrantes e suas funções" /></label>
        <label className="form-wide">Recursos disponíveis<textarea name="resources" rows={3} /></label>
      </div>
      <label className="cover-file-field">Imagem de capa do projeto <span>PNG ou JPEG, até 5 MB (opcional)</span><input type="file" accept="image/png,image/jpeg" onChange={(event) => { setCoverImage(event.target.files?.[0]); event.currentTarget.value = ""; }} /></label>
      {coverPreview && <img className="project-form-cover-preview" src={coverPreview} alt="Prévia da capa do projeto" />}
      <div className="card-actions"><button className="button button-primary" type="submit">Enviar para análise</button><button className="button button-muted" type="button" onClick={props.onCancel}>Cancelar</button></div>
    </form>
  );
}

function ProjectCoverUploader(props: { hasCover: boolean; onUpload: (image: File) => Promise<void> }) {
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const upload = async (image: File) => {
    setError("");
    setUploading(true);
    try {
      await props.onUpload(image);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível atualizar a capa.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="project-cover-upload">
      <label className="button button-light button-small">{uploading ? "Enviando capa..." : props.hasCover ? "Alterar imagem de capa" : "Adicionar imagem de capa"}<input type="file" accept="image/png,image/jpeg" disabled={uploading} onChange={(event) => { const image = event.currentTarget.files?.[0]; event.currentTarget.value = ""; if (image) void upload(image); }} /></label>
      {error && <span role="alert">{error}</span>}
    </div>
  );
}

function DemandDetails(props: { item: Demand; onClose: () => void; onRequest?: (item: Demand) => void }) {
  return (
    <div className="dialog-backdrop" onKeyDown={(event) => { if (event.key === "Escape") props.onClose(); }} onMouseDown={(event) => { if (event.target === event.currentTarget) props.onClose(); }}>
      <section className="detail-dialog" role="dialog" aria-modal="true" aria-labelledby="demand-dialog-title">
        <button className="dialog-close" aria-label="Fechar detalhes" autoFocus onClick={props.onClose}>×</button>
        <span className="eyebrow">DETALHES DA DEMANDA</span>
        <h2 id="demand-dialog-title">{props.item.title}</h2>
        <p>{props.item.description}</p>
        <dl className="detail-grid"><div><dt>Escola</dt><dd>{props.item.schoolName}</dd></div><div><dt>Área</dt><dd>{props.item.area}</dd></div><div><dt>Prioridade</dt><dd>{props.item.priority}</dd></div><div><dt>Status</dt><dd>{props.item.status}</dd></div><div className="detail-wide"><dt>Público-alvo</dt><dd>{props.item.audience}</dd></div></dl>
        <div className="card-actions">{props.onRequest && <button className="button button-primary" onClick={() => props.onRequest?.(props.item)}>Tenho interesse</button>}<button className="button button-muted" onClick={props.onClose}>Fechar</button></div>
      </section>
    </div>
  );
}

function statusLabel(status: PartnershipRequest["status"]) {
  return { PENDING: "Pendente", ACCEPTED: "Aceita", DECLINED: "Recusada", CANCELLED: "Cancelada" }[status];
}

function normalizeText(value: string) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("pt-BR");
}

function NotFound() {
  return <div className="not-found"><span className="eyebrow">PÁGINA NÃO ENCONTRADA</span><h1>Não encontramos esse caminho.</h1><Link className="button button-primary" to="/">Voltar ao início</Link></div>;
}

export default App;
