# Freelance Tracker

A small React app for keeping track of freelance work: who the client is, what each project
pays, whether it is still in progress, finished or already paid, and how much money is
outstanding at any moment.

Built with React 18, TypeScript and Vite. No UI framework, no state library: plain React
state, a typed data model and a hand-written stylesheet.

**Live app:** https://mostafafathy2002.github.io/freelance-tracker/

## What it does

- **Overview** — paid this month, total outstanding, client count and overdue projects, plus a
  six month chart of paid work.
- **Projects** — add a project with a client, amount, status, start date, due date and notes.
  Filter by status or client, search by title, client or notes, sort by newest, amount or due date.
- **Clients** — one card per client with total billed, outstanding and project count.
- **Statuses** — `In progress` → `Done` → `Paid`. Setting a project to paid records the payment
  date, which is what the monthly totals count.
- **Overdue** — anything unpaid whose due date has passed is listed on the overview.

Data is saved to `localStorage`, so a reload keeps everything. First open seeds a handful of
realistic example rows so the app is not an empty screen; they can be edited or deleted like
any other record.

## Running it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-checks, then builds into docs/
npm run preview  # serves the production build
```

## How it is built

```
src/
  types.ts              Client, Project and AppData types
  App.tsx               all state, the save/delete handlers, tab switching
  hooks/
    useLocalStorage.ts  state that reads and writes localStorage
  lib/
    data.ts             ids and the seed data
    format.ts           currency, date and status formatting
    stats.ts            monthly totals, outstanding, overdue, paid-by-month buckets
  components/
    Layout.tsx          top bar, desktop tabs, mobile bottom navigation
    Sheet.tsx           bottom sheet on phones, centred dialog on desktop
    ProjectCard.tsx     one row in a project list
    ProjectSheet.tsx    add / edit project form with validation
    ClientSheet.tsx     add / edit client form
    StatusPill.tsx      the coloured status label
    Icons.tsx           inline SVG icons
  pages/
    Dashboard.tsx       overview and stats
    ProjectsPage.tsx    list, search, filters, sorting
    ClientsPage.tsx     client cards with totals
```

A few decisions worth pointing at:

- **Money is stored as a number**, and every total is computed from the projects list, so a
  status change immediately moves the right amount between "outstanding" and "paid".
- **One source of truth for the form**: `ProjectSheet` builds a complete `Project` and hands it
  up; `App` decides whether that is an insert or an update.
- **Deleting a client is blocked while it still has projects**, instead of silently orphaning
  them.
- **The layout is mobile first**: a fixed bottom navigation and a bottom sheet form on phones,
  inline tabs and a centred dialog from 900px up.

## Deploying

`npm run build` writes the site into `docs/` with `base: '/freelance-tracker/'` (see
`vite.config.ts`). GitHub Pages serves that folder from the `main` branch, so publishing is
`git push` after a build.
