import { Folder, type LucideIcon } from "lucide-react";
import { routeTo } from "@/lib/navigation";
import type { Project, Workspace } from "@/lib/types";
import { projectProgress, shortDate } from "@/lib/workspace";
import { Badge, Empty, IconTile, Progress } from "./ui";

const projectTones = ["purple", "blue", "amber", "rose", "green"];

export function ProjectMark({ title, icon = Folder }: { title: string; icon?: LucideIcon }) {
  return <IconTile icon={icon} tone={projectTones[title.length % projectTones.length]} />;
}

export function ProjectTable({ projects, workspace }: { projects: Project[]; workspace: Workspace }) {
  if (!projects.length) return <Empty title="No projects found" detail="Add a project or try a different filter." />;

  return <div className="table-scroll"><table className="project-table">
    <thead><tr><th>Project name</th><th>Status</th><th className="project-table-wide">Deadline</th><th className="project-table-wide">Progress</th></tr></thead>
    <tbody>{projects.map(project => {
      const client = workspace.clients.find(item => item.id === project.clientId);
      const progress = projectProgress(project, workspace.tasks);
      return <tr key={project.id}>
        <td><a className="table-name" href={routeTo("projects", project.id)}>
          <ProjectMark title={project.title} />
          <span><strong>{project.title}</strong><small>{client?.company || client?.name}</small>
            <small className="project-table-compact">Due {shortDate(project.deadline)} · {progress}% complete</small>
          </span>
        </a></td>
        <td><Badge value={project.status} /></td>
        <td className="tabular project-table-wide">{shortDate(project.deadline)}</td>
        <td className="project-table-wide"><Progress value={progress} /></td>
      </tr>;
    })}</tbody>
  </table></div>;
}
