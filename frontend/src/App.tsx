import { FormEvent, useEffect, useState } from "react";
import { Link, NavLink, Route, Routes } from "react-router-dom";
import {
  api,
  Catalogs,
  Demand,
  Institution,
  NewDemand,
  NewProject,
  PartnershipRequest,
  Project,
} from "./api";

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

function Header() {
  return (
    <header className="topbar">
      <Link className="brand" to="/" aria-label="Extensopedia - página inicial">
        <span className="brand-mark">E</span>
        <span>Extensopedia</span>
      </Link>
      <nav aria-label="Navegação principal">
        <NavLink to="/">Início</NavLink>
        <NavLink to="/escola">Área da Escola</NavLink>
        <NavLink to="/ies">Área da IES</NavLink>
      </nav>
    </header>
  );
}

function App() {
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/escola" element={<SchoolArea />} />
          <Route path="/ies" element={<IesArea />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer>Extensopedia · Conectando escolas e instituições de ensino superior</footer>
    </>
  );
}

function Home() {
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

function PageIntro(props: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="page-intro">
      <span className="eyebrow">{props.eyebrow}</span>
      <h1>{props.title}</h1>
      <p>{props.description}</p>
    </div>
  );
}

function InstitutionPicker(props: {
  institutions: Institution[];
  selected: string;
  onChange: (id: string) => void;
  label: string;
}) {
  return (
    <label className="picker">
      <span>{props.label}</span>
      <select value={props.selected} onChange={(event) => props.onChange(event.target.value)}>
        <option value="">Selecione uma instituição</option>
        {props.institutions.map((institution) => (
          <option key={institution.id} value={institution.id}>
            {institution.name} · {institution.city}/{institution.state}
          </option>
        ))}
      </select>
    </label>
  );
}

function LoadState(props: { loading: boolean; error: string; onRetry: () => void }) {
  if (props.loading) return <p className="notice" role="status">Carregando informações...</p>;
  if (props.error) {
    return <div className="notice notice-error" role="alert">{props.error} <button className="inline-button" onClick={props.onRetry}>Tentar novamente</button></div>;
  }
  return null;
}

function SchoolArea() {
  const schools = useLoad(() => api.schools());
  const catalogs = useLoad(() => api.catalogs());
  const [schoolId, setSchoolId] = useState("");
  const demands = useLoad(() => api.demands(schoolId), [schoolId]);
  const requests = useLoad(() => schoolId ? api.requests(schoolId) : Promise.resolve([]), [schoolId]);
  const [selectedDemand, setSelectedDemand] = useState<Demand | null>(null);
  const [showDemandForm, setShowDemandForm] = useState(false);
  const [feedback, setFeedback] = useState("");
  const school = schools.data?.find((item) => item.id === schoolId);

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
        <InstitutionPicker institutions={schools.data || []} selected={schoolId} onChange={setSchoolId} label="ESCOLHA A ESCOLA" />
        <LoadState loading={schools.loading} error={schools.error} onRetry={schools.reload} />
        {school && (
          <>
            <div className="selected-institution"><span className="institution-icon">⌂</span><div><span className="eyebrow">ESCOLA SELECIONADA</span><h2>{school.name}</h2><p>{school.city}/{school.state}</p></div></div>
            <div className="section-heading"><div><span className="eyebrow">ACOMPANHAMENTO</span><h2>Demandas da escola</h2></div><div className="heading-actions"><span className="count-badge">{demands.data?.length ?? 0}</span><button className="button button-primary button-small" onClick={() => setShowDemandForm((visible) => !visible)}>{showDemandForm ? "Fechar formulário" : "Cadastrar demanda"}</button></div></div>
            <LoadState loading={catalogs.loading} error={catalogs.error} onRetry={catalogs.reload} />
            {showDemandForm && catalogs.data && <NewDemandForm catalogs={catalogs.data} onSubmit={createDemand} onCancel={() => setShowDemandForm(false)} />}
            <LoadState loading={demands.loading} error={demands.error} onRetry={demands.reload} />
            {demands.data && <DemandList items={demands.data} empty="Esta escola ainda não possui demandas cadastradas." onView={setSelectedDemand} />}
            {feedback && <p className={feedback.includes("sucesso") ? "notice notice-success" : "notice notice-error"} role="status">{feedback}</p>}
            <div className="section-heading requests-heading"><div><span className="eyebrow">PARCERIAS</span><h2>Solicitações recebidas</h2></div><span className="count-badge">{requests.data?.filter((item) => item.status === "PENDING").length ?? 0} pendentes</span></div>
            <LoadState loading={requests.loading} error={requests.error} onRetry={requests.reload} />
            {requests.data && <RequestList items={requests.data} onRespond={respond} />}
          </>
        )}
        {!schools.loading && !schools.error && schools.data?.length === 0 && <p className="notice">Nenhuma escola disponível para seleção.</p>}
      </section>
      {selectedDemand && <DemandDetails item={selectedDemand} onClose={() => setSelectedDemand(null)} />}
    </div>
  );
}

function IesArea() {
  const institutions = useLoad(() => api.ies());
  const catalogs = useLoad(() => api.catalogs());
  const [iesId, setIesId] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [search, setSearch] = useState("");
  const [demandArea, setDemandArea] = useState("");
  const [demandCityId, setDemandCityId] = useState("");
  const [projectSearch, setProjectSearch] = useState("");
  const [projectArea, setProjectArea] = useState("");
  const demands = useLoad(() => api.demands(undefined, search, demandArea, demandCityId), [search, demandArea, demandCityId]);
  const projects = useLoad(() => api.projects());
  const requests = useLoad(() => iesId ? api.requestsForIes(iesId) : Promise.resolve([]), [iesId]);
  const [feedback, setFeedback] = useState("");
  const [selectedDemand, setSelectedDemand] = useState<Demand | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const ies = institutions.data?.find((item) => item.id === iesId);
  const iesProjects = projects.data?.filter((project) => project.iesId === iesId) ?? [];
  const visibleProjects = projects.data?.filter((project) =>
    (!projectSearch || normalizeText(`${project.title} ${project.description} ${project.area}`).includes(normalizeText(projectSearch)))
    && (!projectArea || String(project.areaId) === projectArea),
  );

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
      setFeedback("Projeto cadastrado com sucesso e enviado para análise.");
    } catch (reason) {
      setFeedback(reason instanceof Error ? reason.message : "Não foi possível cadastrar o projeto.");
    }
  };

  return (
    <div className="workspace-page">
      <PageIntro eyebrow="ESPAÇO DA IES" title="Conhecimento que se conecta." description="Descubra desafios das escolas, consulte projetos e inicie parcerias com impacto real." />
      <section className="workspace-panel">
        <InstitutionPicker institutions={institutions.data || []} selected={iesId} onChange={(id) => { setIesId(id); setSelectedProjectId(""); setFeedback(""); }} label="ESCOLHA SUA INSTITUIÇÃO" />
        <LoadState loading={institutions.loading} error={institutions.error} onRetry={institutions.reload} />
        {ies && <div className="selected-banner"><span className="institution-icon">✳</span><div><span className="eyebrow">IES SELECIONADA</span><strong>{ies.name}</strong><span>{ies.city}/{ies.state}</span></div></div>}
        <label className="picker project-picker"><span>PROJETO PARA AS SOLICITAÇÕES DE PARCERIA</span><select value={selectedProjectId} onChange={(event) => setSelectedProjectId(event.target.value)} disabled={!iesId || iesProjects.length === 0}><option value="">Selecione um projeto da sua instituição</option>{iesProjects.map((project) => <option key={project.id} value={project.id}>{project.title}</option>)}</select></label>
        {ies && iesProjects.length === 0 && <p className="notice">Sua instituição ainda não tem projetos cadastrados. Cadastre um projeto para poder iniciar uma parceria.</p>}
        <div className="section-heading"><div><span className="eyebrow">OPORTUNIDADES</span><h2>Demandas das escolas</h2></div></div>
        <label className="search-field"><span className="visually-hidden">Buscar demandas</span><span aria-hidden="true">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por tema, escola ou palavra-chave" /></label>
        <div className="filter-row">
          <label><span>Área temática</span><select value={demandArea} onChange={(event) => setDemandArea(event.target.value)}><option value="">Todas as áreas</option>{catalogs.data?.areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}</select></label>
          <label><span>Cidade</span><select value={demandCityId} onChange={(event) => setDemandCityId(event.target.value)}><option value="">Todas as cidades</option>{catalogs.data?.cities.map((city) => <option key={city.id} value={city.id}>{city.name}/{city.state}</option>)}</select></label>
        </div>
        <LoadState loading={catalogs.loading} error={catalogs.error} onRetry={catalogs.reload} />
        <LoadState loading={demands.loading} error={demands.error} onRetry={demands.reload} />
        {demands.data && <DemandList items={demands.data} empty="Nenhuma demanda encontrada. Tente alterar os filtros." onRequest={sendRequest} onView={setSelectedDemand} />}
        {feedback && <p className={feedback.includes("enviada") || feedback.includes("sucesso") ? "notice notice-success" : "notice notice-error"} role="status">{feedback}</p>}
        {ies && (
          <>
            <div className="section-heading requests-heading"><div><span className="eyebrow">ACOMPANHAMENTO</span><h2>Solicitações enviadas</h2></div><span className="count-badge">{requests.data?.filter((item) => item.status === "PENDING").length ?? 0} pendentes</span></div>
            <LoadState loading={requests.loading} error={requests.error} onRetry={requests.reload} />
            {requests.data && <SentRequestList items={requests.data} />}
          </>
        )}
        <div className="section-heading requests-heading"><div><span className="eyebrow">INICIATIVAS</span><h2>Projetos de extensão</h2></div>{ies && <button className="button button-primary button-small" onClick={() => setShowProjectForm((visible) => !visible)}>{showProjectForm ? "Fechar formulário" : "Cadastrar projeto"}</button>}</div>
        {showProjectForm && catalogs.data && <NewProjectForm catalogs={catalogs.data} onSubmit={createProject} onCancel={() => setShowProjectForm(false)} />}
        <label className="search-field"><span className="visually-hidden">Buscar projetos</span><span aria-hidden="true">⌕</span><input value={projectSearch} onChange={(event) => setProjectSearch(event.target.value)} placeholder="Buscar projetos por tema ou palavra-chave" /></label>
        <label className="filter-single"><span>Área do projeto</span><select value={projectArea} onChange={(event) => setProjectArea(event.target.value)}><option value="">Todas as áreas</option>{catalogs.data?.areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}</select></label>
        <LoadState loading={projects.loading} error={projects.error} onRetry={projects.reload} />
        {visibleProjects && <ProjectList items={visibleProjects} empty="Nenhum projeto encontrado para estes filtros." onView={setSelectedProject} />}
      </section>
      {selectedDemand && <DemandDetails item={selectedDemand} onClose={() => setSelectedDemand(null)} onRequest={(item) => { void sendRequest(item); setSelectedDemand(null); }} />}
      {selectedProject && <ProjectDetails item={selectedProject} onClose={() => setSelectedProject(null)} />}
    </div>
  );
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
      {props.items.map((item) => <article className="content-card" key={item.id}><div className="card-topline"><span className="tag">{item.area}</span><span className={`status ${item.status === "Ativo" ? "status-accepted" : "status-pending"}`}>{item.status}</span></div><h3>{item.title}</h3><p className="card-meta">{item.iesName}</p><p>{item.description}</p><button className="button button-muted button-small" onClick={() => props.onView(item)}>Ver detalhes</button></article>)}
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
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await props.onSubmit({
      title: String(form.get("title")),
      description: String(form.get("description")),
      areaId: Number(form.get("areaId")),
      activityTypeId: Number(form.get("activityTypeId")),
      coordinatorName: String(form.get("coordinatorName")),
    });
  };

  return (
    <form className="entry-form" onSubmit={submit}>
      <h3>Nova proposta de projeto</h3>
      <label>Título<input name="title" required maxLength={120} /></label>
      <label>Descrição<textarea name="description" required rows={3} maxLength={1000} /></label>
      <label>Área<select name="areaId" required><option value="">Selecione</option>{props.catalogs.areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}</select></label>
      <label>Tipo de atividade<select name="activityTypeId" required><option value="">Selecione</option>{props.catalogs.activityTypes.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}</select></label>
      <label>Nome do(a) coordenador(a)<input name="coordinatorName" required maxLength={160} /></label>
      <div className="card-actions"><button className="button button-primary" type="submit">Enviar para análise</button><button className="button button-muted" type="button" onClick={props.onCancel}>Cancelar</button></div>
    </form>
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

function ProjectDetails(props: { item: Project; onClose: () => void }) {
  return (
    <div className="dialog-backdrop" onKeyDown={(event) => { if (event.key === "Escape") props.onClose(); }} onMouseDown={(event) => { if (event.target === event.currentTarget) props.onClose(); }}>
      <section className="detail-dialog" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title">
        <button className="dialog-close" aria-label="Fechar detalhes" autoFocus onClick={props.onClose}>×</button>
        <span className="eyebrow">DETALHES DO PROJETO</span>
        <h2 id="project-dialog-title">{props.item.title}</h2>
        <p>{props.item.description}</p>
        <dl className="detail-grid"><div><dt>Instituição</dt><dd>{props.item.iesName}</dd></div><div><dt>Área</dt><dd>{props.item.area}</dd></div><div><dt>Status</dt><dd>{props.item.status}</dd></div></dl>
        <button className="button button-muted" onClick={props.onClose}>Fechar</button>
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
