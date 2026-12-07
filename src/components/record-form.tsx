import { useId, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import {
  deliverableStatuses, paymentMethods, paymentTypes, priorities, projectStatuses, taskStatuses,
  type Editor, type Project, type Workspace,
} from "@/lib/types";
import { dayKey } from "@/lib/workspace";
import { Modal } from "./ui";

function Input({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const id = useId();
  return <div className="form-field"><label htmlFor={id}>{label}</label><input id={id} {...props} /></div>;
}

function Notes({ name = "notes", label = "Notes", value }: { name?: string; label?: string; value?: string }) {
  const id = useId();
  return <div className="form-field"><label htmlFor={id}>{label}</label>
    <textarea id={id} name={name} defaultValue={value} rows={3} maxLength={3000} />
  </div>;
}

function Select({ name, label, value, children }: { name: string; label: string; value?: string; children: ReactNode }) {
  const id = useId();
  return <div className="form-field"><label htmlFor={id}>{label}</label>
    <select id={id} name={name} defaultValue={value ?? ""} required>{children}</select>
  </div>;
}

function Options({ values }: { values: readonly string[] }) {
  return <>{values.map(value => <option key={value}>{value}</option>)}</>;
}

function ProjectSelect({ projects, value }: { projects: Project[]; value?: string }) {
  return <Select name="projectId" label="Project" value={value}>
    <option value="" disabled>Choose a project</option>
    {projects.map(project => <option key={project.id} value={project.id}>{project.title}</option>)}
  </Select>;
}

function Dollars({ label, value, name, min = "0" }: { label: string; value?: number; name: string; min?: string }) {
  return <Input label={label} name={name} type="number" inputMode="decimal" step="0.01" min={min}
    max="999999999" placeholder="0.00" defaultValue={value === undefined ? undefined : (value / 100).toFixed(2)} required />;
}

export function RecordForm({ editor, workspace, onClose, onOpen, onSave, onDelete }: {
  editor: Editor;
  workspace: Workspace;
  onClose: () => void;
  onOpen: (editor: Editor) => void;
  onSave: (data: FormData) => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");
  const title = editor.record ? "Edit " + editor.type : editor.type === "payment" ? "Record payment" : "New " + editor.type;
  const needsClient = editor.type === "project" && !workspace.clients.length;
  const needsProject = (editor.type === "task" || editor.type === "deliverable" || editor.type === "payment") && !workspace.projects.length;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const data = new FormData(event.currentTarget);
    setSaving(true);
    setError("");
    try { await onSave(data); }
    catch (error) {
      setError(error instanceof Error ? error.message : "The record could not be saved.");
      setSaving(false);
    }
  }

  async function remove() {
    if (saving) return;
    setSaving(true);
    setError("");
    try { await onDelete(); }
    catch (error) {
      setError(error instanceof Error ? error.message : "The record could not be deleted.");
      setSaving(false);
    }
  }

  return <Modal title={confirmDelete ? "Delete " + editor.type + "?" : title} onClose={() => { if (!saving) onClose(); }} wide={!confirmDelete}>
    {needsClient || needsProject ? <>
      <p className="modal-description">{needsClient ? "A project needs a client. Create the client profile first." : "Create a project before adding this record."}</p>
      <div className="form-actions"><button className="button" onClick={onClose}>Cancel</button>
        <button className="button primary" onClick={() => onOpen({ type: needsClient ? "client" : "project" })}>{needsClient ? "New client" : "New project"}</button></div>
    </> : <>
    {confirmDelete && <>
      <p className="modal-description">{editor.type === "project" || editor.type === "client"
        ? "This also removes related projects, tasks, deliverables, files, and payment records. This action is permanent."
        : "This record will be permanently removed from your workspace."}</p>
      {error && <p className="error-text" role="alert">{error}</p>}
      <div className="form-actions"><button className="button" disabled={saving} onClick={() => { setConfirmDelete(false); setError(""); }}>Cancel</button>
        <button className="button danger" disabled={saving} onClick={remove}>{saving ? "Deleting…" : "Delete " + editor.type}</button></div>
    </>}
    <form onSubmit={submit} className="record-form" hidden={confirmDelete}>
      <Fields editor={editor} workspace={workspace} />
      {error && <p className="error-text" role="alert">{error}</p>}
      <div className="form-actions">
        {editor.record && <button className="text-danger delete-action" type="button" disabled={saving} onClick={() => { setConfirmDelete(true); setError(""); }}>Delete {editor.type}</button>}
        <button type="button" className="button" disabled={saving} onClick={onClose}>Cancel</button>
        <button type="submit" className="button primary" disabled={saving}>{saving ? "Saving…" : editor.record ? "Save changes" : editor.type === "payment" ? "Record payment" : "Create " + editor.type}</button>
      </div>
    </form></>}
  </Modal>;
}

function Fields({ editor, workspace }: { editor: Editor; workspace: Workspace }) {
  switch (editor.type) {
    case "client": {
      const record = editor.record;
      return <>
        <div className="field-row"><Input label="Full name" name="name" required maxLength={100} defaultValue={record?.name} autoComplete="name" />
          <Input label="Company" name="company" maxLength={120} defaultValue={record?.company} autoComplete="organization" /></div>
        <div className="field-row"><Input label="Email" name="email" type="email" required maxLength={150} defaultValue={record?.email} autoComplete="email" />
          <Input label="Phone" name="phone" type="tel" maxLength={50} defaultValue={record?.phone} autoComplete="tel" /></div>
        <Notes value={record?.notes} />
      </>;
    }
    case "project": {
      const record = editor.record;
      return <>
        <Input label="Project title" name="title" required maxLength={150} defaultValue={record?.title} />
        <Select name="clientId" label="Client" value={record?.clientId || editor.clientId}>
          <option value="" disabled>Choose a client</option>
          {workspace.clients.map(client => <option key={client.id} value={client.id}>{client.company ? client.name + " · " + client.company : client.name}</option>)}
        </Select>
        <Notes name="description" label="Description" value={record?.description} />
        <div className="field-row">
          <Select name="status" label="Status" value={record?.status ?? "Planning"}><Options values={projectStatuses} /></Select>
          <Select name="priority" label="Priority" value={record?.priority ?? "Medium"}><Options values={priorities} /></Select>
        </div>
        <div className="field-row"><Input label="Start date" name="start" type="date" required defaultValue={record?.start ?? dayKey()} />
          <Input label="Deadline" name="deadline" type="date" required defaultValue={record?.deadline} /></div>
        <div className="field-row"><Dollars label="Budget (USD)" name="budget" value={record?.budget} />
          <Dollars label="Agreed amount (USD)" name="agreed" value={record?.agreed} /></div>
        <Input label="Manual progress (%)" name="progress" type="number" min="0" max="100" step="1" placeholder="Automatic from completed tasks" defaultValue={record?.progress ?? undefined} />
      </>;
    }
    case "task": {
      const record = editor.record;
      return <>
        <Input label="Task title" name="title" required maxLength={150} defaultValue={record?.title} />
        <ProjectSelect projects={workspace.projects} value={record?.projectId || editor.projectId} />
        <Notes name="description" label="Description" value={record?.description} />
        <div className="field-row">
          <Select name="status" label="Status" value={record?.status || editor.defaultStatus || "To Do"}><Options values={taskStatuses} /></Select>
          <Select name="priority" label="Priority" value={record?.priority || "Medium"}><Options values={priorities} /></Select>
        </div>
        <Input label="Deadline" name="deadline" type="date" defaultValue={record?.deadline} />
        <label className="check-line"><input name="milestone" type="checkbox" defaultChecked={record?.milestone} />Mark as milestone</label>
      </>;
    }
    case "deliverable": {
      const record = editor.record;
      return <>
        <Input label="Deliverable title" name="title" required maxLength={150} defaultValue={record?.title} />
        <ProjectSelect projects={workspace.projects} value={record?.projectId || editor.projectId} />
        <Notes name="description" label="Description" value={record?.description} />
        <div className="field-row">
          <Select name="status" label="Status" value={record?.status || "Pending"}><Options values={deliverableStatuses} /></Select>
          <Input label="Submission date" name="submittedOn" type="date" defaultValue={record?.submittedOn} />
        </div>
        <Input label="Share link" name="link" type="url" placeholder="https://" maxLength={2000} defaultValue={record?.link} />
        <Input label={record?.attachment ? "Replace attachment (up to 15 MB)" : "Attach file (up to 15 MB)"} name="file" type="file" />
        {record?.attachment && <label className="check-line"><input name="removeFile" type="checkbox" />Remove {record.attachment.name} from the current version</label>}
      </>;
    }
    case "payment": {
      const record = editor.record;
      return <>
        <ProjectSelect projects={workspace.projects} value={record?.projectId || editor.projectId} />
        <div className="field-row"><Dollars label="Amount (USD)" name="amount" value={record?.amount} min="0.01" />
          <Input label="Date received" name="date" type="date" required defaultValue={record?.date || dayKey()} /></div>
        <div className="field-row">
          <Select label="Payment type" name="type" value={record?.type || "Advance"}><Options values={paymentTypes} /></Select>
          <Select label="Payment method" name="method" value={record?.method || "Bank transfer"}><Options values={paymentMethods} /></Select>
        </div>
        <Notes value={record?.notes} />
      </>;
    }
  }
}
