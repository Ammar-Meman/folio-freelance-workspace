# Folio

Folio is a workspace for independent freelancers to manage client projects from the first brief through delivery and payment. Track deadlines, client feedback, and outstanding balances in one place.

[Open the live demo](https://folio-freelance-workspace.vercel.app)

![Folio dashboard showing active projects, earnings in Indian rupees, upcoming deadlines, and project progress](docs/dashboard.webp)

## Features

| Screen | What you can do |
| --- | --- |
| **Overview** | See active and completed projects, upcoming deadlines, earnings, and unpaid balances. |
| **Clients** | Create and edit profiles, search contacts, and review each client’s project and payment history. |
| **Projects** | Plan work with budgets, agreed fees, statuses, priorities, and deadlines. Switch between cards and a list. |
| **Tasks** | Organise tasks and milestones on a board. Filter upcoming or overdue work and record milestone completion. |
| **Deliverables** | Track submission, approval, and revisions. Save a link, attach a file, and revisit earlier versions. |
| **Payments & reports** | Record advances, instalments, and final payments in ₹. Review balances, filter by client, status, or date, and export a CSV. |

## Quick start

Requires **Node.js 22.13+** and npm.

```bash
git clone https://github.com/Ammar-Meman/folio-freelance-workspace.git
cd folio-freelance-workspace
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The workspace starts with sample clients, projects, and payments so you can try every screen. To enter your own data, choose **Workspace help → Clear workspace**. This permanently clears Folio’s records and attachments in the current browser for that site address.

### Try a sample workflow

1. Open a client profile and create a project. Enter a budget, an agreed fee, and a deadline.
2. Add a milestone in the project’s **Tasks** tab and mark it **Completed**. Leave the project’s manual progress field blank to calculate progress from its tasks.
3. Add a deliverable, attach a file or link, and update its status. Open **View history** to see the earlier version.
4. Record an advance in **Payments** and check the outstanding balance. Export a filtered project report from **Reports**.

## How it works

Folio uses the Next.js App Router, React, TypeScript, plain CSS, and IndexedDB. The workspace runs entirely in the browser. Records and files are specific to the browser profile and site address, so the live demo and localhost each have their own data.

Payments are entered manually in Indian rupees with Indian number grouping, paise support, and UPI as a payment method. Each deliverable revision can store one link and one file up to 15 MB.

## Build and deploy

```bash
npm run check
npm run build
```

The build produces a static site in `out/`. Serve that directory over HTTP or use the included `vercel.json` to deploy it on Vercel. The live site deploys from `main`.

| Path | Contents |
| --- | --- |
| `src/app/` | Next.js page, layout, and styles |
| `src/components/` | Workspace screens, forms, and shared controls |
| `src/lib/` | Record types, demo data, calculations, and browser storage |
| `public/` | Branding and dashboard artwork |

## Design credits

The dashboard and client history take cues from the project brief and these product guides. [Bonsai dashboard](https://help.hellobonsai.com/en/articles/16785043-customize-your-home-dashboard) · [HoneyBook client workspaces](https://help.honeybook.com/en/articles/9055403-manage-your-client-relationships-in-honeybook)

The dashboard banner in `public/desk.webp` was created with the built-in ImageGen tool.

<details>
<summary>Artwork generation prompt</summary>

> Wide editorial product photograph for the right half of a freelancer dashboard banner. A cool pale lavender studio set with a neatly stacked lilac paper notebook, an ivory round ceramic pencil holder with just two dark-violet pencils, a lavender glass orb, and a softly curved purple arch in the backdrop. Arrange objects low and to the right, subtle desk shadows, diagonal morning studio light, matte tactile paper, tones from pale lavender to rich indigo, sophisticated restrained minimalism, sharp high-end product photography, 3:2 landscape, no people, no letters, no text, no logos.

</details>
