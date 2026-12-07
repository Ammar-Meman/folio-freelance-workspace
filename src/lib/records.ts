import type { Deliverable, DeliveryDetails, Editor, Workspace } from "./types";

export function putRecord<T extends { id: string }>(records: T[], record: T) {
  return records.some(item => item.id === record.id)
    ? records.map(item => item.id === record.id ? record : item)
    : [record, ...records];
}

export function deliveryDetails(record: Deliverable): DeliveryDetails {
  return {
    title: record.title,
    description: record.description,
    status: record.status,
    submittedOn: record.submittedOn,
    link: record.link,
    attachment: record.attachment,
  };
}

export function attachmentIds(deliverable: Deliverable) {
  return [deliverable.attachment, ...deliverable.history.map(item => item.attachment)]
    .flatMap(attachment => attachment ? [attachment.id] : []);
}

export function deleteRecord(workspace: Workspace, editor: Editor) {
  const id = editor.record?.id;
  if (!id) return workspace;

  if (editor.type === "client" || editor.type === "project") {
    const projects = new Set(editor.type === "client"
      ? workspace.projects.filter(project => project.clientId === id).map(project => project.id)
      : [id]);

    return {
      clients: editor.type === "client" ? workspace.clients.filter(item => item.id !== id) : workspace.clients,
      projects: workspace.projects.filter(item => !projects.has(item.id)),
      tasks: workspace.tasks.filter(item => !projects.has(item.projectId)),
      deliverables: workspace.deliverables.filter(item => !projects.has(item.projectId)),
      payments: workspace.payments.filter(item => !projects.has(item.projectId)),
    };
  }

  if (editor.type === "task") return { ...workspace, tasks: workspace.tasks.filter(item => item.id !== id) };
  if (editor.type === "deliverable") return { ...workspace, deliverables: workspace.deliverables.filter(item => item.id !== id) };
  return { ...workspace, payments: workspace.payments.filter(item => item.id !== id) };
}
