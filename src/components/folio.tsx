"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, CircleAlert, LoaderCircle } from "lucide-react";
import { removeEditor, saveEditor } from "@/lib/editor";
import { routeTo, useRoute } from "@/lib/navigation";
import { attachmentIds } from "@/lib/records";
import { updateWorkspace, watchWorkspace } from "@/lib/storage";
import type { Editor, Task, Workspace } from "@/lib/types";
import { dayKey, emptyWorkspace } from "@/lib/workspace";
import { ClientProfile, Clients } from "./clients";
import { Deliverables } from "./deliverables";
import { Overview } from "./overview";
import { Payments } from "./payments";
import { Projects, ProjectWorkspace } from "./projects";
import { RecordForm } from "./record-form";
import { Reports } from "./reports";
import { Shell } from "./shell";
import { Tasks } from "./tasks";
import { Empty, PageHeading, TextLink } from "./ui";
import { WorkspaceHelp, WorkspaceSearch } from "./workspace-dialogs";

export function Folio() {
  const route = useRoute();
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [editor, setEditor] = useState<Editor>();
  const [openDialog, setOpenDialog] = useState<"search" | "help">();
  const [loadError, setLoadError] = useState(false);
  const [notice, setNotice] = useState<{ message: string; error: boolean }>();

  useEffect(() => {
    let active = true;
    function refresh() {
      updateWorkspace().then(data => {
        if (active) { setWorkspace(data); setLoadError(false); }
      }).catch(() => { if (active) setLoadError(true); });
    }
    refresh();
    const stopWatching = watchWorkspace(refresh);
    return () => { active = false; stopWatching(); };
  }, []);

  useEffect(() => {
    function search(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" && !editor && !openDialog) {
        event.preventDefault();
        if (workspace) setOpenDialog("search");
      }
    }
    window.addEventListener("keydown", search);
    return () => window.removeEventListener("keydown", search);
  }, [editor, openDialog, workspace]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route.page, route.id]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(undefined), 3800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const client = route.page === "clients" ? workspace?.clients.find(item => item.id === route.id) : undefined;
  const project = route.page === "projects" ? workspace?.projects.find(item => item.id === route.id) : undefined;
  const detail = client?.name || project?.title;

  async function save(data: FormData) {
    if (!editor) return;
    const result = await saveEditor(editor, data);
    setWorkspace(result.workspace);
    setEditor(undefined);
    setNotice({ message: editor.type === "payment" && !editor.record ? "Payment recorded." : "Changes saved.", error: false });
    if (editor.type === "project" && !editor.record) window.location.hash = routeTo("projects", result.id);
    if (editor.type === "client" && !editor.record) window.location.hash = routeTo("clients", result.id);
  }

  async function remove() {
    if (!editor) return;
    setWorkspace(await removeEditor(editor));
    setEditor(undefined);
    setNotice({ message: "Record deleted.", error: false });
    if (route.id === editor.record?.id) window.location.hash = routeTo(route.page);
  }

  async function changeTaskStatus(id: string, status: Task["status"]) {
    try {
      setWorkspace(await updateWorkspace(current => ({
        ...current,
        tasks: current.tasks.map(task => task.id === id ? {
          ...task, status, completedOn: status === "Completed" ? task.completedOn || dayKey() : "",
        } : task),
      })));
      setNotice({ message: "Task status updated.", error: false });
    } catch {
      setNotice({ message: "The task status couldn’t be saved.", error: true });
    }
  }

  async function clear() {
    setWorkspace(await updateWorkspace(() => emptyWorkspace, {
      remove: current => current.deliverables.flatMap(attachmentIds),
    }));
    setOpenDialog(undefined);
    window.location.hash = routeTo("overview");
    setNotice({ message: "Workspace cleared.", error: false });
  }

  function screen() {
    if (loadError) return <div className="panel"><Empty title="Workspace unavailable" detail="Check that this browser allows local storage and reload the page." icon={CircleAlert} /></div>;
    if (!workspace) return <div className="loading" role="status"><LoaderCircle size={19} />Opening your workspace…</div>;
    const props = { workspace, onEdit: setEditor };

    if (route.id && !detail) return <>
      <PageHeading title="Record unavailable" description="It may have been removed or saved in a different browser." />
      <TextLink href={routeTo(route.page)}>Back to {route.page}</TextLink>
    </>;

    switch (route.page) {
      case "clients": return client ? <ClientProfile client={client} {...props} /> : <Clients {...props} />;
      case "projects": return project
        ? <ProjectWorkspace key={project.id + (route.view ?? "")} project={project} initialView={route.view} onStatus={changeTaskStatus} {...props} />
        : <Projects {...props} />;
      case "tasks": return <Tasks onStatus={changeTaskStatus} {...props} />;
      case "deliverables": return <Deliverables {...props} />;
      case "payments": return <Payments {...props} />;
      case "reports": return <Reports workspace={workspace} />;
      case "overview": return <Overview {...props} />;
    }
  }

  return <>
    <Shell route={route} detail={detail} onSearch={() => workspace && setOpenDialog("search")} onHelp={() => workspace && setOpenDialog("help")}>
      {screen()}
    </Shell>
    {workspace && editor && <RecordForm key={editor.type + (editor.record?.id ?? "")} editor={editor} workspace={workspace}
      onClose={() => setEditor(undefined)} onOpen={setEditor} onSave={save} onDelete={remove} />}
    {workspace && openDialog === "search" && <WorkspaceSearch workspace={workspace} close={() => setOpenDialog(undefined)} />}
    {workspace && openDialog === "help" && <WorkspaceHelp close={() => setOpenDialog(undefined)} clear={clear} />}
    <div className="notification-area" aria-live="polite">
      {notice && <div className={"toast" + (notice.error ? " toast-error" : "")}>
        {notice.error ? <CircleAlert size={20} /> : <CheckCircle2 size={20} />}{notice.message}
      </div>}
    </div>
  </>;
}
