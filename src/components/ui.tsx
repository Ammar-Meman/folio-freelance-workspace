import { ArrowDownRight, ArrowUpRight, FolderOpen, Plus, Search, X, type LucideIcon } from "lucide-react";
import { useEffect, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { initials } from "@/lib/workspace";

const tones: Record<string, string> = {
  "In Progress": "purple",
  "Planning": "blue",
  "On Hold": "amber",
  "Completed": "green",
  "Cancelled": "neutral",
  "To Do": "neutral",
  "Pending": "neutral",
  "Submitted": "blue",
  "Approved": "green",
  "Revision Required": "rose",
  "High": "rose",
  "Medium": "amber",
  "Low": "neutral",
};

export function Badge({ value }: { value: string }) {
  return <span className={"badge " + (tones[value] ?? "neutral")}><i />{value}</span>;
}

export function IconTile({ icon: Icon, tone = "purple" }: { icon: LucideIcon; tone?: string }) {
  return <span className={"icon-tile " + tone}><Icon size={19} strokeWidth={1.8} aria-hidden="true" /></span>;
}

export function Avatar({ name }: { name: string }) {
  const colors = ["purple", "green", "blue", "rose", "amber"];
  const color = colors[(name.codePointAt(0) ?? 0) % colors.length];
  return <span className={"avatar " + color} aria-hidden="true">{initials(name)}</span>;
}

export function AddButton({ children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className="button primary" {...props}><Plus size={17} aria-hidden="true" />{children}</button>;
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return <a className="text-link" href={href}>{children}</a>;
}

export function PageHeading({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="page-heading">
    <div><h1>{title}</h1><p>{description}</p></div>
    {action}
  </div>;
}

export function PanelHeading({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="panel-heading">
    <div><h2>{title}</h2>{description && <p>{description}</p>}</div>
    {action}
  </div>;
}

export function Empty({ title, detail, icon: Icon = FolderOpen }: { title: string; detail?: string; icon?: LucideIcon }) {
  return <div className="empty"><IconTile icon={Icon} tone="neutral" /><strong>{title}</strong>{detail && <p>{detail}</p>}</div>;
}

export function SearchField({ label, value, onChange, focus }: { label: string; value: string; onChange: (value: string) => void; focus?: boolean }) {
  return <label className="search-field"><Search size={17} aria-hidden="true" />
    <input type="search" data-initial-focus={focus || undefined} aria-label={label} placeholder={label} value={value} onChange={event => onChange(event.target.value)} />
  </label>;
}

export function Filter({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: ReactNode }) {
  return <select className="filter" aria-label={label} value={value} onChange={event => onChange(event.target.value)}>{children}</select>;
}

export function Progress({ value }: { value: number }) {
  return <div className="progress-wrap">
    <div className="progress" role="progressbar" aria-label="Project progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
      <span style={{ width: value + "%" }} />
    </div>
    <span>{value}%</span>
  </div>;
}

export function Metric({ label, value, detail, icon, tone }: { label: string; value: number | string; detail: string; icon: LucideIcon; tone: string }) {
  return <article className="metric panel">
    <div className="metric-top"><IconTile icon={icon} tone={tone} /><span>{label}</span></div>
    <strong>{value}</strong>
    <p>{detail}</p>
  </article>;
}

export function Modal({ title, children, onClose, wide = false }: { title: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    element?.querySelector<HTMLElement>("[data-initial-focus]")?.focus();
    return () => { element?.close(); };
  }, []);

  return <dialog ref={dialog} className={wide ? "modal modal-wide" : "modal"} aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="modal-inner">
      <div className="modal-heading"><h2 id={titleId}>{title}</h2>
        <button type="button" className="icon-button" aria-label="Close dialog" onClick={onClose}><X size={20} /></button>
      </div>
      {children}
    </div>
  </dialog>;
}

export function PaymentDirection({ outstanding = false }: { outstanding?: boolean }) {
  return outstanding ? <ArrowUpRight size={15} aria-hidden="true" /> : <ArrowDownRight size={15} aria-hidden="true" />;
}
