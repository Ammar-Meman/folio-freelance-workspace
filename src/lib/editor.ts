import { attachmentIds, deleteRecord, deliveryDetails, putRecord } from "./records";
import { updateWorkspace } from "./storage";
import {
  deliverableStatuses, paymentMethods, paymentTypes, priorities, projectStatuses, taskStatuses,
  type Editor, type Workspace,
} from "./types";
import { dayKey } from "./workspace";

function newId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), byte => byte.toString(16).padStart(2, "0")).join("");
}

export async function saveEditor(editor: Editor, data: FormData) {
  const id = editor.record?.id ?? newId();
  const text = (field: string) => String(data.get(field) ?? "").trim();
  const amount = (field: string) => Math.round(Number(text(field)) * 100);
  const projectId = text("projectId");

  const selectedFile = data.get("file");
  const file = selectedFile instanceof File && selectedFile.name ? selectedFile : undefined;
  if (file && file.size > 15 * 1024 * 1024) throw new Error("Choose a file up to 15 MB.");
  const upload = file ? { id: newId(), file } : undefined;

  if (editor.type === "project" && text("deadline") < text("start")) {
    throw new Error("The deadline must be on or after the start date.");
  }

  let link = text("link");
  if (link) {
    let url: URL;
    try { url = new URL(link); }
    catch { throw new Error("Enter a complete link starting with https:// or http://."); }
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("Use an https:// or http:// link.");
    link = url.href;
  }

  const workspace = await updateWorkspace(current => {
    switch (editor.type) {
      case "client": {
        checkRecord(current.clients, editor.record);
        return { ...current, clients: putRecord(current.clients, {
          id, name: required(text("name"), "a client name"), company: text("company"),
          email: required(text("email"), "an email address"), phone: text("phone"), notes: text("notes"),
        }) };
      }
      case "project": {
        checkRecord(current.projects, editor.record);
        const clientId = text("clientId");
        if (!current.clients.some(client => client.id === clientId)) throw new Error("Choose an existing client.");
        return { ...current, projects: putRecord(current.projects, {
          id, clientId, title: required(text("title"), "a project title"), description: text("description"),
          budget: amount("budget"), agreed: amount("agreed"), start: text("start"), deadline: text("deadline"),
          status: option(text("status"), projectStatuses), priority: option(text("priority"), priorities),
          progress: text("progress") === "" ? null : Number(text("progress")),
        }) };
      }
      case "task": {
        const previous = checkRecord(current.tasks, editor.record);
        checkProject(current, projectId);
        const status = option(text("status"), taskStatuses);
        return { ...current, tasks: putRecord(current.tasks, {
          id, projectId, title: required(text("title"), "a task title"), description: text("description"),
          deadline: text("deadline"), priority: option(text("priority"), priorities), status,
          milestone: data.has("milestone"),
          completedOn: status === "Completed" ? previous?.completedOn || dayKey() : "",
        }) };
      }
      case "deliverable": {
        const previous = checkRecord(current.deliverables, editor.record);
        checkProject(current, projectId);
        const status = option(text("status"), deliverableStatuses);
        const details = {
          title: required(text("title"), "a deliverable title"), description: text("description"), status,
          submittedOn: text("submittedOn") || (status === "Pending" ? "" : dayKey()), link,
          attachment: upload
            ? { id: upload.id, name: upload.file.name, size: upload.file.size }
            : data.has("removeFile") ? null : previous?.attachment ?? null,
        };
        const prior = previous ? deliveryDetails(previous) : null;
        const history = previous?.history ?? [];
        if (prior && JSON.stringify(prior) === JSON.stringify(details) && previous?.projectId === projectId) return current;
        return { ...current, deliverables: putRecord(current.deliverables, {
          ...details, id, projectId,
          history: prior ? [{ ...prior, changedAt: new Date().toISOString() }, ...history] : history,
        }) };
      }
      case "payment": {
        checkRecord(current.payments, editor.record);
        checkProject(current, projectId);
        const paid = amount("amount");
        if (!Number.isSafeInteger(paid) || paid <= 0) throw new Error("Enter a payment amount greater than zero.");
        return { ...current, payments: putRecord(current.payments, {
          id, projectId, amount: paid, date: text("date"), type: option(text("type"), paymentTypes),
          method: option(text("method"), paymentMethods), notes: text("notes"),
        }) };
      }
    }
  }, upload ? { add: upload } : undefined);

  return { workspace, id };
}

export function removeEditor(editor: Editor) {
  return updateWorkspace(workspace => deleteRecord(workspace, editor), {
    remove: workspace => {
      const remaining = deleteRecord(workspace, editor).deliverables;
      return workspace.deliverables.filter(item => !remaining.some(next => next.id === item.id)).flatMap(attachmentIds);
    },
  });
}

function required(value: string, label: string) {
  if (!value) throw new Error("Enter " + label + ".");
  return value;
}

function option<T extends string>(value: string, options: readonly T[]): T {
  const match = options.find(item => item === value);
  if (!match) throw new Error("Select one of the available options.");
  return match;
}

function checkRecord<T extends { id: string }>(records: T[], record?: T) {
  if (!record) return undefined;
  const latest = records.find(item => item.id === record.id);
  if (!latest) throw new Error("This record was deleted in another tab.");
  return latest;
}

function checkProject(workspace: Workspace, projectId: string) {
  if (!workspace.projects.some(project => project.id === projectId)) throw new Error("Choose an existing project.");
}
