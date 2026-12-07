import { CalendarDays, CheckCircle2, Clock3, Flag, FolderKanban, Timer, Wallet, CircleDollarSign } from "lucide-react";
import { routeTo } from "@/lib/navigation";
import type { Editor, Workspace } from "@/lib/types";
import { byDeadline, dayKey, isActive, money, projectBalance, relativeDay, sumPayments } from "@/lib/workspace";
import { AddButton, Empty, IconTile, Metric, PageHeading, PanelHeading, TextLink } from "./ui";
import { ProjectTable } from "./project-table";
import { StatusChart } from "./status-chart";

function Upcoming({ workspace }: { workspace: Workspace }) {
  const today = dayKey();
  const active = workspace.projects.filter(isActive);
  const tasks = workspace.tasks.filter(task => task.deadline >= today && task.status !== "Completed"
    && active.some(project => project.id === task.projectId));
  const deadlines = [
    ...tasks.map(task => ({
      id: task.id, title: task.title, deadline: task.deadline, projectId: task.projectId, milestone: task.milestone,
      subtitle: workspace.projects.find(project => project.id === task.projectId)?.title || "",
    })),
    ...active.filter(project => project.deadline >= today).map(project => ({
      id: project.id, title: project.title, deadline: project.deadline, projectId: project.id, milestone: false,
      subtitle: "Project deadline",
    })),
  ].sort(byDeadline).slice(0, 3);

  return <section className="panel deadline-panel">
    <PanelHeading title="Upcoming deadlines" description="What needs your attention next" action={<TextLink href={routeTo("tasks")}>View tasks</TextLink>} />
    {deadlines.length ? <ul className="deadline-list">{deadlines.map(item => {
      const date = new Date(item.deadline + "T12:00:00Z");
      return <li key={item.id}>
        <a href={routeTo("projects", item.projectId)} className="deadline-row">
          <IconTile icon={item.milestone ? Flag : item.id === item.projectId ? CalendarDays : Clock3} tone={item.milestone ? "purple" : item.id === item.projectId ? "amber" : "blue"} />
          <span className="deadline-name"><strong>{item.title}</strong><small>{item.subtitle}</small></span>
          <span className="deadline-date"><small>{new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(date)}</small><strong>{date.getUTCDate()}</strong></span>
        </a>
      </li>;
    })}</ul> : <Empty title="Your calendar is clear" detail="Upcoming project and task deadlines appear here." icon={CalendarDays} />}
  </section>;
}

export function Overview({ workspace, onEdit }: { workspace: Workspace; onEdit: (editor: Editor) => void }) {
  const active = workspace.projects.filter(isActive).length;
  const completed = workspace.projects.filter(project => project.status === "Completed").length;
  const outstanding = workspace.projects.reduce((total, project) => total + projectBalance(project, workspace.payments).outstanding, 0);
  const unpaid = workspace.projects.filter(project => projectBalance(project, workspace.payments).outstanding > 0).length;
  const today = dayKey();
  const weekEnd = relativeDay(7);
  const thisWeek = workspace.tasks.filter(task => task.status !== "Completed" && task.deadline >= today && task.deadline <= weekEnd
    && workspace.projects.some(project => project.id === task.projectId && isActive(project))).length;
  const date = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(new Date());

  return <>
    <PageHeading title="Overview" description="Here’s what’s happening across your freelance work."
      action={<AddButton onClick={() => onEdit({ type: "project" })}>New project</AddButton>} />
    <section className="welcome">
      <div className="welcome-photo" aria-hidden="true" />
      <div className="welcome-content">
        <span className="welcome-date"><CalendarDays size={15} aria-hidden="true" />{date}</span>
        <h2>Good to see you.</h2>
        <p>{active} active {active === 1 ? "project" : "projects"} <span>·</span> {thisWeek} {thisWeek === 1 ? "task" : "tasks"} due in the next 7 days</p>
        <a className="button welcome-button" href={routeTo("projects")}>View projects</a>
      </div>
    </section>
    <div className="metrics">
      <Metric label="Active projects" value={active} detail="Planning, in progress, or on hold" icon={FolderKanban} tone="purple" />
      <Metric label="Completed projects" value={completed} detail="Projects marked complete" icon={CheckCircle2} tone="green" />
      <Metric label="Total earnings" value={money(sumPayments(workspace.payments))} detail="Payments received to date" icon={Wallet} tone="blue" />
      <Metric label="Outstanding" value={money(outstanding)} detail={"Across " + unpaid + (unpaid === 1 ? " project" : " projects")} icon={CircleDollarSign} tone="amber" />
    </div>
    <div className="dashboard-grid"><StatusChart projects={workspace.projects} /><Upcoming workspace={workspace} /></div>
    <section className="panel table-panel">
      <PanelHeading title="Recent projects" description="A quick look at the work on your desk" action={<TextLink href={routeTo("projects")}>View all projects</TextLink>} />
      <ProjectTable projects={workspace.projects.slice(0, 5)} workspace={workspace} />
    </section>
  </>;
}
