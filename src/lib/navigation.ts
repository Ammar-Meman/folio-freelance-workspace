import { useSyncExternalStore } from "react";
import type { Route } from "./types";

const pages: Route["page"][] = ["overview", "clients", "projects", "tasks", "deliverables", "payments", "reports"];

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "");
  const [page, id, view] = hash.replace(/^#\/?/, "").split("/");
  if (page === "clients" || page === "projects") return { page, id, view };
  return { page: pages.find(item => item === page) ?? "overview" };
}

export function routeTo(page: Route["page"], id?: string, view?: string) {
  if (page === "overview") return "#/";
  return "#/" + page + (id ? "/" + id : "") + (view ? "/" + view : "");
}
