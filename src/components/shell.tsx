import {
  BarChart3, ChevronRight, CircleHelp, ClipboardList, Files, FolderKanban,
  LayoutDashboard, Menu, Search, UsersRound, Wallet, X,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { routeTo } from "@/lib/navigation";
import type { Route } from "@/lib/types";

const navigation = [
  { page: "overview", label: "Overview", icon: LayoutDashboard },
  { page: "clients", label: "Clients", icon: UsersRound },
  { page: "projects", label: "Projects", icon: FolderKanban },
  { page: "tasks", label: "Tasks", icon: ClipboardList },
  { page: "deliverables", label: "Deliverables", icon: Files },
  { page: "payments", label: "Payments", icon: Wallet },
  { page: "reports", label: "Reports", icon: BarChart3 },
] as const;

export function Shell({ route, detail, onSearch, onHelp, children }: {
  route: Route;
  detail?: string;
  onSearch: () => void;
  onHelp: () => void;
  children: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const menuClose = useRef<HTMLButtonElement>(null);
  const current = navigation.find(item => item.page === route.page);
  const CurrentIcon = current?.icon ?? LayoutDashboard;

  useEffect(() => {
    if (!menuOpen) return;
    menuClose.current?.focus();
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuToggle.current?.focus();
      }
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  function navLinks(items: typeof navigation[number][]) {
    return items.map(({ page, label, icon: Icon }) => <a key={page} href={routeTo(page)}
      className={route.page === page ? "nav-item selected" : "nav-item"}
      aria-current={route.page === page ? "page" : undefined}
      onClick={() => setMenuOpen(false)}>
      <Icon size={19} strokeWidth={1.8} aria-hidden="true" />{label}
    </a>);
  }

  return <div className="shell">
    <a className="skip-link" href="#main-content" onClick={event => {
      event.preventDefault();
      document.getElementById("main-content")?.focus();
    }}>Skip to content</a>
    {menuOpen && <button className="menu-shade" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    <aside className={"sidebar" + (menuOpen ? " menu-open" : "")} id="sidebar">
      <a className="brand" href={routeTo("overview")} onClick={() => setMenuOpen(false)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/folio.svg" alt="" width={36} height={36} /><span>folio<span className="brand-period">.</span></span>
      </a>
      <button ref={menuClose} className="icon-button mobile-close" aria-label="Close navigation" onClick={() => { setMenuOpen(false); menuToggle.current?.focus(); }}><X size={20} /></button>
      <nav aria-label="Workspace">
        <p className="nav-label">Workspace</p>
        {navLinks(navigation.slice(0, 5))}
        <p className="nav-label second">Business</p>
        {navLinks(navigation.slice(5))}
      </nav>
      <div className="sidebar-bottom">
        <button className="nav-item help-link" onClick={() => { setMenuOpen(false); onHelp(); }}><CircleHelp size={19} strokeWidth={1.8} aria-hidden="true" />Workspace help</button>
        <div className="sidebar-profile">
          <span className="profile-avatar" aria-hidden="true">F</span>
          <div><strong>My Folio</strong><span>Personal workspace</span></div>
        </div>
      </div>
    </aside>
    <div className="shell-main">
      <header className="topbar">
        <button ref={menuToggle} className="icon-button menu-toggle" aria-label="Open navigation" aria-expanded={menuOpen} aria-controls="sidebar" onClick={() => setMenuOpen(true)}><Menu size={22} /></button>
        <div className="breadcrumb"><CurrentIcon size={17} aria-hidden="true" />
          {detail ? <><a href={routeTo(route.page)}>{current?.label}</a><ChevronRight size={14} aria-hidden="true" /><strong>{detail}</strong></> : <strong>{current?.label}</strong>}
        </div>
        <button className="global-search" onClick={onSearch}><Search size={17} aria-hidden="true" /><span>Search workspace</span><kbd>Ctrl K</kbd></button>
      </header>
      <main className="content" id="main-content" tabIndex={-1}>{children}</main>
    </div>
  </div>;
}
