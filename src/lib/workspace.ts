import type { Payment, Project, Task, Workspace } from "./types";

export const emptyWorkspace: Workspace = {
  clients: [],
  projects: [],
  tasks: [],
  deliverables: [],
  payments: [],
};

// Keep dates as local calendar days and money as integer paise.
export function dayKey(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function relativeDay(offset: number) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return dayKey(date);
}

export function shortDate(value: string) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    month: "short", day: "numeric", timeZone: "UTC",
  }).format(new Date(value + "T12:00:00Z"));
}

export function longDate(value: string) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  }).format(new Date(value + "T12:00:00Z"));
}

export function money(paise: number) {
  const digits = paise % 100 === 0 ? 0 : 2;
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", minimumFractionDigits: digits, maximumFractionDigits: digits,
  }).format(paise / 100);
}

export function sumPayments(payments: Payment[]) {
  return payments.reduce((total, payment) => total + payment.amount, 0);
}

export function projectBalance(project: Project, payments: Payment[]) {
  const paid = sumPayments(payments.filter(payment => payment.projectId === project.id));
  return { paid, outstanding: Math.max(0, project.agreed - paid) };
}

export function projectProgress(project: Project, tasks: Task[]) {
  if (project.status === "Completed") return 100;
  if (project.progress !== null) return project.progress;
  const related = tasks.filter(task => task.projectId === project.id);
  if (!related.length) return 0;
  return Math.round(100 * related.filter(task => task.status === "Completed").length / related.length);
}

export function isActive(project: Project) {
  return project.status === "In Progress" || project.status === "Planning" || project.status === "On Hold";
}

export function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
}

export function byDeadline<T extends { deadline: string }>(left: T, right: T) {
  return (left.deadline || "9999").localeCompare(right.deadline || "9999");
}

export function orderedPayments(payments: Payment[]) {
  return [...payments].sort((a, b) => b.date.localeCompare(a.date));
}
