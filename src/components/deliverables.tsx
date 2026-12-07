import { useState } from "react";
import { Download, ExternalLink, FileCheck2, History, Pencil } from "lucide-react";
import { routeTo } from "@/lib/navigation";
import { readAttachment } from "@/lib/storage";
import { deliverableStatuses, type Deliverable, type DeliveryDetails, type Editor, type Workspace } from "@/lib/types";
import { longDate } from "@/lib/workspace";
import { AddButton, Badge, Empty, Filter, IconTile, Modal, PageHeading, SearchField } from "./ui";

function Assets({ details }: { details: DeliveryDetails }) {
  const [error, setError] = useState("");

  async function download() {
    if (!details.attachment) return;
    try {
      const file = await readAttachment(details.attachment.id);
      if (!file) throw new Error("The file is missing from this browser.");
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = details.attachment.name;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("This file couldn’t be downloaded from browser storage.");
    }
  }

  return <div className="asset-links">
    {details.link && <a className="text-link" href={details.link} target="_blank" rel="noreferrer"><ExternalLink size={15} aria-hidden="true" />Open link</a>}
    {details.attachment && <button className="text-link" onClick={download}><Download size={16} aria-hidden="true" />{details.attachment.name}</button>}
    {error && <p className="error-text" role="alert">{error}</p>}
  </div>;
}

export function Deliverables({ workspace, projectId, onEdit }: { workspace: Workspace; projectId?: string; onEdit: (editor: Editor) => void }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [projectFilter, setProjectFilter] = useState("");
  const [historyId, setHistoryId] = useState("");
  const selected = projectId || projectFilter;
  const items = workspace.deliverables.filter(item => (!selected || item.projectId === selected)
    && (!status || item.status === status) && item.title.toLowerCase().includes(query.trim().toLowerCase()));
  const historyItem = workspace.deliverables.find(item => item.id === historyId);
  const action = <AddButton onClick={() => onEdit({ type: "deliverable", projectId: selected })}>New deliverable</AddButton>;

  return <>
    {!projectId && <PageHeading title="Deliverables" description="Keep track of submissions, client approvals, and revisions." action={action} />}
    <div className="toolbar">
      <SearchField label="Search deliverables" value={query} onChange={setQuery} />
      {!projectId && <Filter label="Filter deliverables by project" value={projectFilter} onChange={setProjectFilter}>
        <option value="">All projects</option>{workspace.projects.map(project => <option key={project.id} value={project.id}>{project.title}</option>)}
      </Filter>}
      <Filter label="Filter deliverables by status" value={status} onChange={setStatus}>
        <option value="">All statuses</option>{deliverableStatuses.map(item => <option key={item}>{item}</option>)}
      </Filter>
      {projectId && action}
    </div>
    {items.length ? <div className="cards">{items.map(item => {
      const project = workspace.projects.find(project => project.id === item.projectId);
      return <article className="panel record-card deliverable-card" key={item.id}>
        <div className="record-head">
          <IconTile icon={FileCheck2} /><div><h2>{item.title}</h2>{!projectId && <a className="muted plain-link" href={routeTo("projects", item.projectId)}>{project?.title}</a>}</div>
          <button className="icon-button" aria-label={"Edit " + item.title} onClick={() => onEdit({ type: "deliverable", record: item })}><Pencil size={16} /></button>
        </div>
        <div className="task-meta"><Badge value={item.status} />{item.submittedOn && <span className="muted">Submitted {longDate(item.submittedOn)}</span>}</div>
        {item.description && <p className="muted preserve-lines">{item.description}</p>}
        <Assets details={item} />
        <div className="record-footer"><button className="text-link" onClick={() => setHistoryId(item.id)}><History size={16} aria-hidden="true" />View history</button></div>
      </article>;
    })}</div> : <div className="panel"><Empty title="No deliverables found" detail="Add a deliverable or try a different filter." icon={FileCheck2} /></div>}
    {historyItem && <HistoryDialog item={historyItem} close={() => setHistoryId("")} />}
  </>;
}

function HistoryDialog({ item, close }: { item: Deliverable; close: () => void }) {
  return <Modal title="Deliverable history" onClose={close}>
    <p className="modal-description">{item.title}</p>
    <ol className="history-list">
      <HistoryEntry details={item} label="Current version" />
      {item.history.map((revision, index) => <HistoryEntry key={index} details={revision} label={"Replaced " + new Date(revision.changedAt).toLocaleString("en-IN")} />)}
    </ol>
    {!item.history.length && <p className="muted">Previous versions will appear when you edit this deliverable.</p>}
  </Modal>;
}

function HistoryEntry({ details, label }: { details: DeliveryDetails; label: string }) {
  return <li><div className="history-head"><strong>{label}</strong><Badge value={details.status} /></div>
    <div>{details.title}</div>
    {details.submittedOn && <small>Submitted {longDate(details.submittedOn)}</small>}
    {details.description && <p className="muted preserve-lines">{details.description}</p>}
    <Assets details={details} />
  </li>;
}
