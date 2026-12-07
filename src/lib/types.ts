export const projectStatuses = ["Planning", "In Progress", "On Hold", "Completed", "Cancelled"] as const;
export const taskStatuses = ["To Do", "In Progress", "Completed"] as const;
export const deliverableStatuses = ["Pending", "Submitted", "Approved", "Revision Required"] as const;
export const priorities = ["Low", "Medium", "High"] as const;
export const paymentTypes = ["Advance", "Installment", "Final"] as const;
export const paymentMethods = ["UPI", "Bank transfer", "Cash", "Card", "Other"] as const;

export type ProjectStatus = (typeof projectStatuses)[number];
export type TaskStatus = (typeof taskStatuses)[number];
export type DeliverableStatus = (typeof deliverableStatuses)[number];
export type Priority = (typeof priorities)[number];

export type Client = {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  notes: string;
};

export type Project = {
  id: string;
  clientId: string;
  title: string;
  description: string;
  budget: number;
  agreed: number;
  start: string;
  deadline: string;
  status: ProjectStatus;
  priority: Priority;
  progress: number | null;
};

export type Task = {
  id: string;
  projectId: string;
  title: string;
  description: string;
  deadline: string;
  priority: Priority;
  status: TaskStatus;
  milestone: boolean;
  completedOn: string;
};

export type Attachment = {
  id: string;
  name: string;
  size: number;
};

export type DeliveryDetails = {
  title: string;
  description: string;
  status: DeliverableStatus;
  submittedOn: string;
  link: string;
  attachment: Attachment | null;
};

export type Deliverable = DeliveryDetails & {
  id: string;
  projectId: string;
  history: (DeliveryDetails & { changedAt: string })[];
};

export type Payment = {
  id: string;
  projectId: string;
  amount: number;
  date: string;
  type: (typeof paymentTypes)[number];
  method: (typeof paymentMethods)[number];
  notes: string;
};

export type Workspace = {
  clients: Client[];
  projects: Project[];
  tasks: Task[];
  deliverables: Deliverable[];
  payments: Payment[];
};

export type Route = {
  page: "overview" | "clients" | "projects" | "tasks" | "deliverables" | "payments" | "reports";
  id?: string;
  view?: string;
};

export type Editor =
  | { type: "client"; record?: Client }
  | { type: "project"; record?: Project; clientId?: string }
  | { type: "task"; record?: Task; projectId?: string; defaultStatus?: TaskStatus }
  | { type: "deliverable"; record?: Deliverable; projectId?: string }
  | { type: "payment"; record?: Payment; projectId?: string };
