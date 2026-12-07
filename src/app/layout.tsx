import type { Metadata } from "next";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import "./workspace.css";
import "./responsive.css";

export const metadata: Metadata = {
  title: "Folio — Freelance Workspace",
  description: "Manage freelance clients, projects, deliverables, and payments in one workspace.",
  icons: { icon: "/folio.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
