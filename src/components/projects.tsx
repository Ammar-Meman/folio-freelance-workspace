import { useState } from "react";
import { CalendarDays, LayoutGrid, List, Pencil } from "lucide-react";
import { routeTo } from "@/lib/navigation";
import { projectStatuses, type Editor, type Project, type Task, type Workspace } from "@/lib/types";
import { longDate, money, projectBalance, projectProgress } from "@/lib/workspace";
import { AddButton, Badge, Empty, Filter, PageHeading, PanelHeading, Progress, SearchField, TextLink } from "./ui";
import { ProjectMark, ProjectTable } from "./project-table";
import { Tasks } from "./tasks";
import { Deliverables } from "./deliverables";
import { Payments } from "./payments";

type Props = { workspace: Workspace; onEdit: (editor: Editor) => void };

export function Projects({ workspace, onEdit }: Props) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [clientId, setClientId] = useState("");
  const [view, setView] = useState<"cards" | "list">("cards");
  const projects = workspace.projects.filter(project => {
    const client = workspace.clients.find(client => client.id === project.clientId);
    return (!status || project.status === status) && (!clientId || project.clientId === clientId)
      && [project.title, client?.name, client?.company].join(" ").toLowerCase().includes(query.trim().toLowerCase());
  });

  return <>
    <PageHeading title="Projects" description="See where every project stands, from first plans to final delivery."
      action={<AddButton onClick={() => onEdit({ type: "project", clientId })}>New project</AddButton>} />
    <div className="toolbar">
      <SearchField label="Search projects" value={query} onChange={setQuery} />
      <Filter label="Filter projects by status" value={status} onChange={setStatus}>
        <option value="">All statuses</option>{projectStatuses.map(item => <option key={item}>{item}</option>)}
      </Filter>
      <Filter label="Filter projects by client" value={clientId} onChange={setClientId}>
        <option value="">All clients</option>{workspace.clients.map(client => <option key={client.id} value={client.id}>{client.company || client.name}</option>)}
      </Filter>
      <div className="segmented view-toggle" role="group" aria-label="Project view">
        <button aria-label="Card view" aria-pressed={view === "cards"} onClick={() => setView("cards")}><LayoutGrid size={18} /></button>
        <button aria-label="List view" aria-pressed={view === "list"} onClick={() => setView("list")}><List size={18} /></button>
      </div>
    </div>
    {view === "list" ? <div className="panel"><ProjectTable projects={projects} workspace={workspace} /></div>
      : projects.length ? <div className="cards">{projects.map(project => <ProjectCard key={project.id} project={project} workspace={workspace} />)}</div>
        : <div className="panel"><Empty title="No projects found" detail="Create a project or try different filters." /></div>}
  </>;
}

function ProjectCard({ project, workspace }: { project: Project; workspace: Workspace }) {
  const client = workspace.clients.find(client => client.id === project.clientId);
  return <article className="panel record-card">
    <div className="record-head"><ProjectMark title={project.title} />
      <div><h2><a href={routeTo("projects", project.id)}>{project.title}</a></h2><p>{client?.company || client?.name}</p></div>
    </div>
    <div className="task-meta"><Badge value={project.status} /><Badge value={project.priority} /></div>
    <div><span className="field-caption">Progress</span><Progress value={projectProgress(project, workspace.tasks)} /></div>
    <div className="record-footer">
      <span className="due"><CalendarDays size={16} aria-hidden="true" />{longDate(project.deadline)}</span>
      <TextLink href={routeTo("projects", project.id)}>Open project</TextLink>
    </div>
  </article>;
}

const sections = ["Overview", "Tasks", "Deliverables", "Payments"] as const;

export function ProjectWorkspace({ workspace, project, onEdit, onStatus, initialView }: Props & {
  project: Project;
  initialView?: string;
  onStatus: (taskId: string, status: Task["status"]) => Promise<void>;
}) {
  const [section, setSection] = useState<(typeof sections)[number]>(sections.find(item => item.toLowerCase() === initialView) ?? "Overview");
  const client = workspace.clients.find(client => client.id === project.clientId);
  const tasks = workspace.tasks.filter(task => task.projectId === project.id);
  const milestones = tasks.filter(task => task.milestone);
  const deliveries = workspace.deliverables.filter(item => item.projectId === project.id);
  const balance = projectBalance(project, workspace.payments);
  const completed = tasks.filter(task => task.status === "Completed").length;
  const approved = deliveries.filter(item => item.status === "Approved").length;

  return <>
    <PageHeading title={project.title} description={client?.company || client?.name || "Project workspace"}
      action={<button className="button" onClick={() => onEdit({ type: "project", record: project })}><Pencil size={16} />Edit project</button>} />
    <div className="detail-tags"><Badge value={project.status} /><Badge value={project.priority} />
      {client && <TextLink href={routeTo("clients", client.id)}>View client profile</TextLink>}
    </div>
    <div className="section-tabs" role="group" aria-label="Project workspace views">{sections.map(item =>
      <button key={item} aria-pressed={section === item} onClick={() => setSection(item)}>{item}</button>)}
    </div>
    {section === "Overview" && <div className="detail-grid">
      <section className="panel info-panel">
        <PanelHeading title="Project details" />
        <p className="preserve-lines muted">{project.description || "No project description yet."}</p>
        <dl className="facts"><div><dt>Start date</dt><dd>{longDate(project.start)}</dd></div>
          <div><dt>Deadline</dt><dd>{longDate(project.deadline)}</dd></div>
          <div><dt>Budget</dt><dd>{money(project.budget)}</dd></div>
          <div><dt>Agreed amount</dt><dd>{money(project.agreed)}</dd></div>
          <div><dt>Payments received</dt><dd>{money(balance.paid)}</dd></div>
          <div><dt>Outstanding</dt><dd>{money(balance.outstanding)}</dd></div>
        </dl>
      </section>
      <section className="panel info-panel">
        <PanelHeading title="Project progress" description={project.status === "Completed" ? "This project is complete." : project.progress === null ? "Calculated from your completed tasks." : "Progress is set manually."} />
        <Progress value={projectProgress(project, tasks)} />
        <dl className="facts"><div><dt>Tasks completed</dt><dd>{completed} / {tasks.length}</dd></div>
          <div><dt>Milestones completed</dt><dd>{milestones.filter(task => task.status === "Completed").length} / {milestones.length}</dd></div>
          <div><dt>Deliverables approved</dt><dd>{approved} / {deliveries.length}</dd></div>
        </dl>
      </section>
    </div>}
    {section === "Tasks" && <Tasks workspace={workspace} projectId={project.id} onEdit={onEdit} onStatus={onStatus} />}
    {section === "Deliverables" && <Deliverables workspace={workspace} projectId={project.id} onEdit={onEdit} />}
    {section === "Payments" && <Payments workspace={workspace} projectId={project.id} onEdit={onEdit} />}
  </>;
}
