import { projectStatuses, type Project } from "@/lib/types";
import { PanelHeading } from "./ui";

const statusColors: Record<Project["status"], string> = {
  "In Progress": "#745ee9",
  "Planning": "#6da5e7",
  "On Hold": "#e9ab65",
  "Completed": "#50ac90",
  "Cancelled": "#a7a4b4",
};

export function StatusChart({ projects }: { projects: Project[] }) {
  const entries = projectStatuses.map(status => ({
    status, count: projects.filter(project => project.status === status).length, color: statusColors[status],
  }));
  let angle = 0;
  const stops = entries.filter(entry => entry.count).map(({ color, count }) => {
    const start = angle;
    angle += count / projects.length * 360;
    return color + " " + start + "deg " + angle + "deg";
  });

  return <section className="panel status-panel">
    <PanelHeading title="Project status" description="Includes completed and cancelled projects" />
    <div className="chart-body">
      <div className="donut" style={{ background: stops.length ? "conic-gradient(" + stops.join(",") + ")" : "var(--border)" }} aria-hidden="true">
        <div><strong>{projects.length}</strong><span>{projects.length === 1 ? "Project" : "Projects"}</span></div>
      </div>
      <ul className="chart-legend" aria-label="Projects by status">{entries.map(({ status, count, color }) =>
        <li key={status}><i style={{ background: color }} /><span>{status}</span><strong>{count}</strong></li>
      )}</ul>
    </div>
  </section>;
}
