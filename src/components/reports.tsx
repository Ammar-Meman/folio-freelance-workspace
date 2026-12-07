import { useState } from "react";
import { Banknote, CircleDollarSign, Download, FolderKanban } from "lucide-react";
import { projectStatuses, type Workspace } from "@/lib/types";
import { money, projectBalance, projectProgress, sumPayments } from "@/lib/workspace";
import { Balances } from "./payments";
import { StatusChart } from "./status-chart";
import { Filter, Metric, PageHeading, PanelHeading } from "./ui";

function quoteCsv(value: string | number) {
  const text = String(value);
  const safe = typeof value === "string" && /^[\s]*[=+@-]/.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function Reports({ workspace }: { workspace: Workspace }) {
  const [clientId, setClientId] = useState("");
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const invalid = Boolean(from && to && to < from);
  const projects = invalid ? [] : workspace.projects.filter(project => (!clientId || project.clientId === clientId)
    && (!status || project.status === status) && (!from || project.deadline >= from) && (!to || project.start <= to));
  const payments = workspace.payments.filter(payment => projects.some(project => project.id === payment.projectId)
    && (!from || payment.date >= from) && (!to || payment.date <= to));
  const outstanding = projects.reduce((total, project) => total + projectBalance(project, workspace.payments).outstanding, 0);

  function exportReport() {
    const rows = [
      ["Project", "Client", "Status", "Start date", "Deadline", "Progress (%)", "Budget (USD)", "Agreed (USD)", "Received in range (USD)", "Outstanding (USD)"],
      ...projects.map(project => {
        const client = workspace.clients.find(item => item.id === project.clientId);
        return [
          project.title, client?.company || client?.name || "", project.status, project.start, project.deadline,
          projectProgress(project, workspace.tasks), project.budget / 100, project.agreed / 100,
          projectBalance(project, payments).paid / 100, projectBalance(project, workspace.payments).outstanding / 100,
        ];
      }),
    ];
    const csv = rows.map(row => row.map(quoteCsv).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "folio-project-report.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <>
    <PageHeading title="Reports" description="Review project activity and earnings across your client work."
      action={<button className="button" onClick={exportReport} disabled={!projects.length}><Download size={17} />Export CSV</button>} />
    <section className="panel info-panel report-filters">
      <PanelHeading title="Filter report" description="Dates include projects active in that period and payments received during it." />
      <div className="toolbar report-toolbar">
        <Filter label="Report client" value={clientId} onChange={setClientId}>
          <option value="">All clients</option>{workspace.clients.map(client => <option key={client.id} value={client.id}>{client.company || client.name}</option>)}
        </Filter>
        <Filter label="Report project status" value={status} onChange={setStatus}>
          <option value="">All statuses</option>{projectStatuses.map(item => <option key={item}>{item}</option>)}
        </Filter>
        <label>From <input type="date" value={from} onChange={event => setFrom(event.target.value)} /></label>
        <label>To <input type="date" value={to} onChange={event => setTo(event.target.value)} /></label>
        {(clientId || status || from || to) && <button className="text-link" onClick={() => { setClientId(""); setStatus(""); setFrom(""); setTo(""); }}>Clear filters</button>}
      </div>
      {invalid && <p className="error-text" role="alert">The end date must be on or after the start date.</p>}
    </section>
    <div className="metrics metrics-three">
      <Metric label="Projects" value={projects.length} detail="Matching this report" icon={FolderKanban} tone="purple" />
      <Metric label="Received" value={money(sumPayments(payments))} detail="Payments in this date range" icon={Banknote} tone="green" />
      <Metric label="Outstanding" value={money(outstanding)} detail="Current balance on matching projects" icon={CircleDollarSign} tone="amber" />
    </div>
    <div className="report-grid">
      <StatusChart projects={projects} />
      <section className="panel table-panel"><PanelHeading title="Project earnings" description="All-time amounts and current balances for the selected projects" /><Balances projects={projects} workspace={workspace} /></section>
    </div>
  </>;
}
