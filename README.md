# Folio

Folio is a personal workspace for managing freelance clients, projects, deadlines, deliverables, and manual payments. It uses Next.js, TypeScript, plain CSS, and browser storage.

## Run locally

Use Node.js 22.13 or newer for the Next.js development and build tools.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The first visit loads sample records. To start with an empty workspace, use **Workspace help → Clear workspace**. Clearing the workspace permanently removes its records and files from the current browser.

## Try the workflow

1. Create or open a client in **Clients**, then create a project from the client profile.
2. Set the project budget, agreed amount, deadline, status, and priority. Leave manual progress blank to calculate progress from completed tasks.
3. In the project’s **Tasks** view, create a milestone and move it to **Completed**. Use the main task board to filter for upcoming or overdue work.
4. In **Deliverables**, add a file or link, record the submission, and update the status after feedback. **View history** keeps earlier versions available.
5. Record an advance or installment in **Payments** and check the remaining balance. **Reports** filters projects by client, status, and dates and exports a CSV.

## Build and check

```sh
npm run check
npm run build
```

The build writes a static site to `out/`. Serve that folder over HTTP from the root of a static host. The application has no API routes or backend database.

Records and file attachments are saved in IndexedDB for this browser and site address. Use the same browser profile and address for repeat visits. Payments are recorded manually in Indian rupees (INR), with UPI available as a payment method. This version opens a separate INR workspace. Earlier USD records are still stored under the original workspace in the same browser. Each deliverable revision can store one file up to 15 MB and one link.

## Where the code lives

- `src/app/` contains the Next.js page, layout, and styles.
- `src/components/` contains the workspace screens, shared controls, and forms.
- `src/lib/` contains the record types, calculations, demo data, and browser storage.

## Design references and artwork

The submission screenshot and these product guides informed the sidebar, dashboard, and client history. [Bonsai home dashboard](https://help.hellobonsai.com/en/articles/16785043-customize-your-home-dashboard) · [HoneyBook client workspaces](https://help.honeybook.com/en/articles/9055403-manage-your-client-relationships-in-honeybook)

The dashboard artwork is saved as `public/desk.webp` and was created with the built-in ImageGen tool using this prompt.

> Wide editorial product photograph for the right half of a freelancer dashboard banner. A cool pale lavender studio set with a neatly stacked lilac paper notebook, an ivory round ceramic pencil holder with just two dark-violet pencils, a lavender glass orb, and a softly curved purple arch in the backdrop. Arrange objects low and to the right, subtle desk shadows, diagonal morning studio light, matte tactile paper, tones from pale lavender to rich indigo, sophisticated restrained minimalism, sharp high-end product photography, 3:2 landscape, no people, no letters, no text, no logos.
