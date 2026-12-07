import { useState } from "react";
import { CalendarDays, CircleDollarSign, Pencil, Receipt, Wallet } from "lucide-react";
import { routeTo } from "@/lib/navigation";
import type { Editor, Payment, Project, Workspace } from "@/lib/types";
import { longDate, money, orderedPayments, projectBalance, sumPayments } from "@/lib/workspace";
import { AddButton, Empty, Filter, IconTile, Metric, PageHeading, PanelHeading } from "./ui";

export function PaymentTable({ workspace, payments, onEdit }: { workspace: Workspace; payments: Payment[]; onEdit: (editor: Editor) => void }) {
  if (!payments.length) return <Empty title="No payments yet" detail="Recorded advances, installments, and final payments show up here." icon={Receipt} />;

  return <div className="table-scroll" role="region" aria-label="Recorded payments" tabIndex={0}><table>
    <thead><tr><th>Payment</th><th>Received on</th><th>Method</th><th>Amount</th><th><span className="sr-only">Actions</span></th></tr></thead>
    <tbody>{orderedPayments(payments).map(payment => {
      const project = workspace.projects.find(item => item.id === payment.projectId);
      return <tr key={payment.id}>
        <td><a className="table-name" href={routeTo("projects", project?.id)}>
          <IconTile icon={Receipt} tone="green" /><span><strong>{payment.type}</strong><small>{project?.title}</small></span>
        </a></td>
        <td>{longDate(payment.date)}</td><td>{payment.method}</td><td className="amount positive">{money(payment.amount)}</td>
        <td><button className="icon-button" aria-label={"Edit " + payment.type.toLowerCase() + " payment for " + project?.title} onClick={() => onEdit({ type: "payment", record: payment })}><Pencil size={16} /></button></td>
      </tr>;
    })}</tbody>
  </table></div>;
}

export function Balances({ projects, workspace }: { projects: Project[]; workspace: Workspace }) {
  if (!projects.length) return <Empty title="No project balances" detail="Create a project to start tracking earnings." icon={Wallet} />;

  return <div className="table-scroll" role="region" aria-label="Project balances" tabIndex={0}><table>
    <thead><tr><th>Project</th><th>Agreed amount</th><th>Received</th><th>Outstanding</th></tr></thead>
    <tbody>{projects.map(project => {
      const balance = projectBalance(project, workspace.payments);
      return <tr key={project.id}>
        <td><a className="plain-link amount" href={routeTo("projects", project.id)}>{project.title}</a></td>
        <td>{money(project.agreed)}</td><td className="amount positive">{money(balance.paid)}</td>
        <td className={balance.outstanding ? "amount pending-text" : "amount"}>{money(balance.outstanding)}</td>
      </tr>;
    })}</tbody>
  </table></div>;
}

export function Payments({ workspace, onEdit, projectId }: { workspace: Workspace; onEdit: (editor: Editor) => void; projectId?: string }) {
  const [filter, setFilter] = useState("");
  const visibleProjects = workspace.projects.filter(project => !(projectId || filter) || project.id === (projectId || filter));
  const payments = workspace.payments.filter(payment => visibleProjects.some(project => project.id === payment.projectId));
  const outstanding = visibleProjects.reduce((total, project) => total + projectBalance(project, payments).outstanding, 0);
  const add = <AddButton onClick={() => onEdit({ type: "payment", projectId: projectId || filter })}>Record payment</AddButton>;

  return <>
    {!projectId && <PageHeading title="Payments" description="Record payments and see what’s still outstanding." action={add} />}
    {!projectId && <div className="toolbar"><Filter label="Filter payments by project" value={filter} onChange={setFilter}>
      <option value="">All projects</option>{workspace.projects.map(project => <option key={project.id} value={project.id}>{project.title}</option>)}
    </Filter></div>}
    <div className="metrics metrics-three">
      <Metric label="Agreed amounts" value={money(visibleProjects.reduce((total, project) => total + project.agreed, 0))} detail="Across selected projects" icon={CalendarDays} tone="purple" />
      <Metric label="Total received" value={money(sumPayments(payments))} detail="Manually recorded payments" icon={Wallet} tone="green" />
      <Metric label="Outstanding" value={money(outstanding)} detail="Remaining agreed amounts" icon={CircleDollarSign} tone="amber" />
    </div>
    {!projectId && <section className="panel table-panel"><PanelHeading title="Project balances" /><Balances projects={visibleProjects} workspace={workspace} /></section>}
    <section className="panel table-panel"><PanelHeading title="Payment history" action={projectId ? add : undefined} /><PaymentTable workspace={workspace} payments={payments} onEdit={onEdit} /></section>
  </>;
}
