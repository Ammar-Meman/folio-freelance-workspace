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

  return <div className="table-scroll"><table>
    <thead><tr><th>Project name</th><th>Status</th><th>Deadline</th><th>Progress</th></tr></thead>
    <tbody>{projects.map(project => <tr key={project.id}>
      <td><a className="table-name" href={routeTo("projects", project.id)}>
        <ProjectMark title={project.title} />
        <span><strong>{project.title}</strong><small>{workspace.clients.find(client => client.id === project.clientId)?.company || workspace.clients.find(client => client.id === project.clientId)?.name}</small></span>
      </a></td>
      <td><Badge value={project.status} /></td>
      <td className="tabular">{shortDate(project.deadline)}</td>
      <td><Progress value={projectProgress(project, workspace.tasks)} /></td>
    </tr>)}</tbody>
  </table></div>;
}
