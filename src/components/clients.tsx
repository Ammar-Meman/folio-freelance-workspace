import { useState } from "react";
import { Building2, Mail, Pencil, Phone, UsersRound } from "lucide-react";
import { routeTo } from "@/lib/navigation";
import type { Client, Editor, Workspace } from "@/lib/types";
import { isActive, money, projectBalance, sumPayments } from "@/lib/workspace";
import { AddButton, Avatar, Empty, Filter, PageHeading, PanelHeading, SearchField, TextLink } from "./ui";
import { ProjectTable } from "./project-table";
import { PaymentTable } from "./payments";

export function Clients({ workspace, onEdit }: { workspace: Workspace; onEdit: (editor: Editor) => void }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const clients = workspace.clients.map(client => ({
    client, projects: workspace.projects.filter(project => project.clientId === client.id),
  })).filter(({ client, projects }) => {
    const matches = [client.name, client.company, client.email, client.phone].join(" ").toLowerCase().includes(query.trim().toLowerCase());
    if (filter === "active") return matches && projects.some(isActive);
    if (filter === "inactive") return matches && !projects.some(isActive);
    return matches;
  });

  return <>
    <PageHeading title="Clients" description="Manage your contacts and see the work you’ve done together." action={<AddButton onClick={() => onEdit({ type: "client" })}>New client</AddButton>} />
    <div className="toolbar">
      <SearchField label="Search clients" value={query} onChange={setQuery} />
      <Filter label="Filter clients" value={filter} onChange={setFilter}><option value="">All clients</option><option value="active">With active projects</option><option value="inactive">Without active projects</option></Filter>
    </div>
    {clients.length ? <div className="cards client-cards">{clients.map(({ client, projects }) =>
      <article key={client.id} className="panel record-card">
        <div className="record-head"><Avatar name={client.name} /><div><h2><a href={routeTo("clients", client.id)}>{client.name}</a></h2><p>{client.company || "Independent client"}</p></div></div>
        <a className="contact-line" href={"mailto:" + client.email}><Mail size={16} aria-hidden="true" />{client.email}</a>
        {client.phone && <a className="contact-line" href={"tel:" + client.phone}><Phone size={16} aria-hidden="true" />{client.phone}</a>}
        <div className="record-footer"><span>{projects.length} {projects.length === 1 ? "project" : "projects"}</span><TextLink href={routeTo("clients", client.id)}>View profile</TextLink></div>
      </article>
    )}</div> : <div className="panel"><Empty title="No clients found" detail="Add a client or try a different search." icon={UsersRound} /></div>}
  </>;
}

export function ClientProfile({ client, workspace, onEdit }: { client: Client; workspace: Workspace; onEdit: (editor: Editor) => void }) {
  const projects = workspace.projects.filter(project => project.clientId === client.id);
  const payments = workspace.payments.filter(payment => projects.some(project => project.id === payment.projectId));
  const outstanding = projects.reduce((total, project) => total + projectBalance(project, payments).outstanding, 0);

  return <>
    <PageHeading title={client.name} description={client.company || "Client profile"}
      action={<button className="button" onClick={() => onEdit({ type: "client", record: client })}><Pencil size={16} />Edit client</button>} />
    <div className="detail-grid">
      <section className="panel info-panel">
        <PanelHeading title="Contact details" />
        <div className="contact-stack">
          {client.company && <span className="contact-line"><Building2 size={17} />{client.company}</span>}
          <a className="contact-line" href={"mailto:" + client.email}><Mail size={17} />{client.email}</a>
          {client.phone && <a className="contact-line" href={"tel:" + client.phone}><Phone size={17} />{client.phone}</a>}
        </div>
        <h3>Notes</h3><p className="preserve-lines muted">{client.notes || "No notes yet."}</p>
      </section>
      <section className="panel info-panel">
        <PanelHeading title="Client summary" />
        <dl className="facts"><div><dt>Projects</dt><dd>{projects.length}</dd></div><div><dt>Payments received</dt><dd>{money(sumPayments(payments))}</dd></div><div><dt>Outstanding balance</dt><dd>{money(outstanding)}</dd></div></dl>
      </section>
    </div>
    <section className="panel table-panel"><PanelHeading title="Projects" action={<AddButton onClick={() => onEdit({ type: "project", clientId: client.id })}>New project</AddButton>} /><ProjectTable projects={projects} workspace={workspace} /></section>
    <section className="panel table-panel"><PanelHeading title="Payment history" /><PaymentTable workspace={workspace} payments={payments} onEdit={onEdit} /></section>
  </>;
}
