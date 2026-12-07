import { useState } from "react";
import { ClipboardList, FileCheck2, FolderKanban, Search, UsersRound } from "lucide-react";
import { routeTo } from "@/lib/navigation";
import type { Workspace } from "@/lib/types";
import { Empty, IconTile, Modal, SearchField } from "./ui";

export function WorkspaceSearch({ workspace, close }: { workspace: Workspace; close: () => void }) {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();

  const suggestions = [
    ...workspace.projects.map(item => ({
      id: item.id, label: item.title, detail: "Project",
      terms: item.description, url: routeTo("projects", item.id), icon: FolderKanban, tone: "purple",
    })),
    ...workspace.clients.map(item => ({
      id: item.id, label: item.name, detail: item.company || "Client",
      terms: item.email, url: routeTo("clients", item.id), icon: UsersRound, tone: "green",
    })),
  ];
  const matches = search ? [
    ...suggestions,
    ...workspace.tasks.map(item => ({
      id: item.id, label: item.title, detail: "Task · " + (workspace.projects.find(project => project.id === item.projectId)?.title ?? ""),
      terms: item.description, url: routeTo("projects", item.projectId, "tasks"), icon: ClipboardList, tone: "blue",
    })),
    ...workspace.deliverables.map(item => ({
      id: item.id, label: item.title, detail: "Deliverable · " + (workspace.projects.find(project => project.id === item.projectId)?.title ?? ""),
      terms: item.description, url: routeTo("projects", item.projectId, "deliverables"), icon: FileCheck2, tone: "amber",
    })),
  ].filter(item => [item.label, item.detail, item.terms].join(" ").toLowerCase().includes(search)).slice(0, 8) : suggestions.slice(0, 5);

  return <Modal title="Search workspace" onClose={close}>
    <SearchField label="Find clients, projects, tasks, or deliverables" value={query} onChange={setQuery} focus />
    {matches.length ? <ul className="search-results">{matches.map(item => <li key={item.id}>
      <a href={item.url} onClick={close}><IconTile icon={item.icon} tone={item.tone} /><span><strong>{item.label}</strong><small>{item.detail}</small></span></a>
    </li>)}</ul> : <Empty title="No matching records" icon={Search} />}
  </Modal>;
}

export function WorkspaceHelp({ close, clear }: { close: () => void; clear: () => Promise<void> }) {
  const [confirm, setConfirm] = useState(false);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  async function confirmClear() {
    setWorking(true);
    setError("");
    try { await clear(); }
    catch { setError("This workspace could not be cleared."); setWorking(false); }
  }

  return <Modal title={confirm ? "Clear workspace?" : "Workspace help"} onClose={() => { if (!working) close(); }}>
    <div className="help-copy">
      {confirm ? <p>Delete all clients, projects, tasks, deliverables, files, and payment records from this browser. This action is permanent.</p> : <>
        <p>Folio saves your records and attached files in this browser. Open this same address in this browser to access them again.</p>
        <p>The workspace starts with sample records. If you’re ready to enter your own work, clear the workspace below.</p>
      </>}
      {error && <p className="error-text" role="alert">{error}</p>}
    </div>
    <div className="form-actions">
      <button className="button" disabled={working} onClick={confirm ? () => setConfirm(false) : close}>{confirm ? "Cancel" : "Done"}</button>
      <button className={confirm ? "button danger" : "button"} disabled={working} onClick={confirm ? confirmClear : () => setConfirm(true)}>{working ? "Clearing…" : "Clear workspace"}</button>
    </div>
  </Modal>;
}
