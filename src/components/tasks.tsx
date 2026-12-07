import { useState } from "react";
import { CalendarDays, ClipboardList, Flag, Pencil, Plus } from "lucide-react";
import { routeTo } from "@/lib/navigation";
import { priorities, taskStatuses, type Editor, type Task, type Workspace } from "@/lib/types";
import { byDeadline, dayKey, longDate, relativeDay, shortDate } from "@/lib/workspace";
import { AddButton, Badge, Empty, Filter, PageHeading, SearchField } from "./ui";

const lanes = { "To Do": "neutral", "In Progress": "purple", "Completed": "green" };

type Props = {
  workspace: Workspace;
  projectId?: string;
  onEdit: (editor: Editor) => void;
  onStatus: (taskId: string, status: Task["status"]) => Promise<void>;
};

export function Tasks({ workspace, projectId, onEdit, onStatus }: Props) {
  const [query, setQuery] = useState("");
  const [projectFilter, setProjectFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [priority, setPriority] = useState("");
  const [saving, setSaving] = useState("");
  const today = dayKey();
  const selectedProject = projectId || projectFilter;
  const tasks = workspace.tasks.filter(task => {
    if (selectedProject && task.projectId !== selectedProject) return false;
    if (priority && task.priority !== priority) return false;
    if (!task.title.toLowerCase().includes(query.trim().toLowerCase())) return false;
    if (!dateFilter) return true;
    if (task.status === "Completed" || !task.deadline) return false;
    if (dateFilter === "overdue") return task.deadline < today;
    return task.deadline >= today && task.deadline <= relativeDay(7);
  }).sort(byDeadline);

  function add(status: Task["status"] = "To Do") {
    onEdit({ type: "task", projectId: selectedProject, defaultStatus: status });
  }

  return <>
    {!projectId && <PageHeading title="Tasks" description="Plan the work, track deadlines, and move milestones forward." action={<AddButton onClick={() => add()}>New task</AddButton>} />}
    <div className="toolbar">
      <SearchField label="Search tasks" value={query} onChange={setQuery} />
      {!projectId && <Filter label="Filter tasks by project" value={projectFilter} onChange={setProjectFilter}>
        <option value="">All projects</option>{workspace.projects.map(project => <option value={project.id} key={project.id}>{project.title}</option>)}
      </Filter>}
      <Filter label="Filter tasks by deadline" value={dateFilter} onChange={setDateFilter}>
        <option value="">Any deadline</option><option value="upcoming">Next 7 days</option><option value="overdue">Overdue</option>
      </Filter>
      <Filter label="Filter tasks by priority" value={priority} onChange={setPriority}>
        <option value="">Any priority</option>{priorities.map(item => <option key={item}>{item}</option>)}
      </Filter>
      {projectId && <AddButton onClick={() => add()}>New task</AddButton>}
    </div>
    {!tasks.length && (query || dateFilter || priority) && <div className="panel no-matches"><Empty title="No matching tasks" detail="Try adjusting the search or filters." icon={ClipboardList} /></div>}
    <div className="board">{taskStatuses.map(status => {
      const column = tasks.filter(task => task.status === status);
      return <section className="lane" key={status} aria-label={status}>
        <div className="lane-head"><span className={"lane-dot " + lanes[status]} /><h2>{status}</h2><span className="lane-count">{column.length}</span></div>
        <div className="lane-cards">{column.map(task => {
          const project = workspace.projects.find(item => item.id === task.projectId);
          const overdue = task.status !== "Completed" && !!task.deadline && task.deadline < today;

          return <article className="panel task-card" key={task.id}>
            <div className="task-title"><h3>{task.title}</h3><button className="icon-button" aria-label={"Edit " + task.title} onClick={() => onEdit({ type: "task", record: task })}><Pencil size={15} /></button></div>
            {!projectId && <a className="muted plain-link" href={routeTo("projects", task.projectId)}>{project?.title}</a>}
            {task.description && <p className="task-description">{task.description}</p>}
            <div className="task-meta"><Badge value={task.priority} />
              {task.deadline && <span className={overdue ? "due overdue" : "due"}><CalendarDays size={15} aria-hidden="true" />{shortDate(task.deadline)}{overdue && " · Overdue"}</span>}
            </div>
            {task.milestone && <div className="milestone"><Flag size={15} aria-hidden="true" />{task.completedOn ? "Milestone completed " + longDate(task.completedOn) : "Milestone"}</div>}
            <Filter label={"Status for " + task.title} value={task.status} onChange={async value => {
              if (saving) return;
              setSaving(task.id);
              try { await onStatus(task.id, value as Task["status"]); }
              finally { setSaving(""); }
            }}>{taskStatuses.map(item => <option key={item}>{item}</option>)}</Filter>
          </article>;
        })}</div>
        <button className="lane-add" onClick={() => add(status)}><Plus size={17} aria-hidden="true" /> Add task<span className="sr-only"> to {status}</span></button>
      </section>;
    })}</div>
  </>;
}
