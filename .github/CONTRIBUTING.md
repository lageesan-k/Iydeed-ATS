# Contributing Guide - iydeed ATS

Welcome to the team. Read this guide before your first commit.

## 1. Project structure

```
Iydeed-ATS-UOM/
|-- apps/                    -> things we RUN and DEPLOY
|   |-- backend/             -> Backend (NestJS)           - http://localhost:4000
|   |   |-- prisma/
|   |   |   |-- schema/      -> Database tables (one .prisma file per module)
|   |   |   `-- migrations/  -> Database change history (SQL)
|   |   `-- src/
|   |       |-- config/      -> Settings and their rules
|   |       |-- common/      -> Shared tools (errors, logging, later guards)
|   |       |-- database/    -> Database connection (PrismaService) + /health/db
|   |       `-- modules/     -> FEATURES - one folder per feature
|   |-- web-company/         -> Company portal (Next.js)   - http://localhost:3000
|   |-- web-candidate/       -> Candidate portal (Next.js) - http://localhost:3001
|   `-- web-admin/           -> Platform admin (Next.js)   - http://localhost:3002
|-- packages/                -> LIBRARIES the apps use (never deployed alone)
|   `-- ui/                  -> Shared UI components and design tokens (@iydeed/ui)
|-- .github/                 -> CODEOWNERS, PR template, this guide
|-- docker-compose.yml       -> Local services (PostgreSQL, Redis, Mailpit)
|-- pnpm-workspace.yaml      -> Workspace folders + shared library versions (catalog)
`-- package.json             -> Commands for the whole project
```

**The rules:**

- Runs on its own -> `apps/`. Used by other code -> `packages/`. Website -> name starts with `web-`.
- **Backend work** -> `apps/backend/`. **Screen work** -> `apps/web-<portal>/`. **A component used by 2+ portals** -> `packages/ui/`.
- Candidate and company accounts are separate: one email can never be both.
- The admin portal is for iydeed staff only.
- Only the backend talks to the database. Websites always go through the backend.

## 2. Requirements

- **Node.js 26 LTS** (from nodejs.org)
- **pnpm** (the version is in the root `package.json` -> `packageManager`)
- **Docker Desktop**
- **Git** with an **SSH key** added to your GitHub account
- **VS Code** with these extensions: ESLint, Prettier, EditorConfig, Prisma
- In VS Code, turn on **File -> Auto Save**

> This project uses **pnpm only**. Never run `npm install` - it creates a second lock file and breaks version consistency.

## 3. First-time setup

Make sure **Docker Desktop** is running ("Engine running"), then:

```
git clone git@github.com:lageesan-k/Iydeed-ATS-UOM.git
cd Iydeed-ATS-UOM
pnpm install
Copy-Item apps/backend/.env.example apps/backend/.env
Copy-Item apps/web-company/.env.example apps/web-company/.env.local
Copy-Item apps/web-candidate/.env.example apps/web-candidate/.env.local
Copy-Item apps/web-admin/.env.example apps/web-admin/.env.local
docker compose up -d
pnpm db:migrate
pnpm dev
```

`pnpm db:migrate` creates the database tables on your computer. Check it worked: open http://localhost:4000/health/db - you should see `"database":"ok"`.

| App           | Address               |
| ------------- | --------------------- |
| web-company   | http://localhost:3000 |
| web-candidate | http://localhost:3001 |
| web-admin     | http://localhost:3002 |
| backend       | http://localhost:4000 |

### Local services (Docker)

| Service    | Address               | Used for                      |
| ---------- | --------------------- | ----------------------------- |
| PostgreSQL | `localhost:5433`      | Database                      |
| Redis      | `localhost:6379`      | Background job queue          |
| Mailpit    | http://localhost:8025 | Fake inbox - read test emails |

> The database uses port **5433** (not the default 5432), so it does not conflict with any PostgreSQL already installed on your computer.

| Command                  | What it does                                 |
| ------------------------ | -------------------------------------------- |
| `docker compose up -d`   | Start the services                           |
| `docker compose ps`      | Check they are running and healthy           |
| `docker compose logs -f` | Watch their logs                             |
| `docker compose stop`    | Pause them (data kept)                       |
| `docker compose down -v` | WARNING: delete all local data (fresh start) |

### Environment files

- `.env.example` files list the settings each app needs - they **are** committed.
- `apps/backend/.env` and each website's `.env.local` hold your real values - they are **never** committed.
- Never put secrets in a `NEXT_PUBLIC_` setting: those are visible in the browser.
- Never share secrets by chat or email. Use the team password manager.

## 4. Daily commands

| Command                                | What it does                                                           |
| -------------------------------------- | ---------------------------------------------------------------------- |
| `docker compose up -d`                 | Start the local services                                               |
| `pnpm install`                         | Install all libraries                                                  |
| `pnpm db:migrate`                      | Apply new database migrations + generate the client (after every pull) |
| `pnpm dev`                             | Run everything together                                                |
| `pnpm --filter backend dev`            | Run only the backend                                                   |
| `pnpm --filter web-company dev`        | Run only the company portal                                            |
| `pnpm --filter web-candidate dev`      | Run only the candidate portal                                          |
| `pnpm --filter web-admin dev`          | Run only the admin portal                                              |
| `pnpm lint`                            | Check for code problems                                                |
| `pnpm typecheck`                       | Check for TypeScript errors                                            |
| `pnpm build`                           | Build everything for production                                        |
| `pnpm format`                          | Format all files                                                       |
| `pnpm format:check`                    | Check formatting without changing files                                |
| `pnpm --filter <name> add x`           | Add library `x` to one app (e.g. `backend`, `web-company`)             |
| `pnpm db:generate`                     | Regenerate the Prisma client only                                      |
| `pnpm db:studio`                       | Open Prisma Studio to view data in the browser                         |
| `pnpm db:migration:new --name add_xxx` | Create a new migration file after changing a `.prisma` file            |

### After every `git pull`

```
docker compose up -d
pnpm install
pnpm db:migrate
```

## 5. Shared UI and library versions

- Shared components live in `packages/ui` and are imported as `@iydeed/ui/...`.
- Build a component inside your website first. Move it to `packages/ui` only when a second website needs it.
- `packages/ui` must not call the backend or import `next/link` - data comes in through props.
- Every change to `packages/` is reviewed by the lead, because it affects all websites.
- Main library versions (Next.js, React, TypeScript, Tailwind, Prisma) are set once in `pnpm-workspace.yaml` under `catalog:`.
  In a `package.json`, write `"catalog:"` instead of a version number. Never upgrade one app alone.

## 6. Database (Prisma)

- The database **definition** lives in `apps/backend/prisma/`:
  - `schema/` - tables, one `.prisma` file per module (`schema.prisma` holds settings only)
  - `migrations/` - SQL history of every change (committed, never edited after merge)
- The database **connection code** lives in `apps/backend/src/database/`.
- In code use the Prisma names (`legalName`); in the database the names are snake_case (`legal_name`) through `@map`.

**When you change a table:**

1. Edit the `.prisma` file and save it.
2. `pnpm --filter backend exec prisma validate`
3. `pnpm db:migration:new --name short_description`
4. Read the new `migration.sql` - is it what you expect?
5. `pnpm db:migrate`
6. Commit the `.prisma` file **and** the new migration folder together.

**Rules:**

- Never edit or delete a migration after it is merged - create a new one.
- Never use `prisma db push` - it skips migrations.
- Never commit `apps/backend/src/generated/` - everyone generates it locally.
- Every change to `apps/backend/prisma/` is reviewed by the lead.

## 7. Branches

| Branch      | Purpose                                     | Deploys to (later) |
| ----------- | ------------------------------------------- | ------------------ |
| `main`      | **Production.** Only release and hotfix PRs | Production         |
| `develop`   | **Integration.** All feature PRs go here    | Staging            |
| `feat/...`  | One task, short-lived                       | -                  |
| `hotfix/..` | Urgent production fix                       | -                  |

Both `main` and `develop` are protected: **no direct pushes**, every change needs a pull request and the lead's approval. Merged branches are **kept** on GitHub (never delete them).

## 8. Starting a task

Always start from the **latest** `develop`, on a **new** branch (never reuse an old one):

```
git switch develop
git pull
git switch -c feat/IYD-12-apply-for-job
```

### Branch names

Format: `type/JIRA-KEY-short-name`

| Type       | Use for                                   |
| ---------- | ----------------------------------------- |
| `feat`     | A new feature users will see              |
| `fix`      | A bug fix                                 |
| `chore`    | Setup or maintenance (no user change)     |
| `refactor` | Improving code without changing behaviour |
| `docs`     | Documentation only                        |
| `test`     | Tests only                                |
| `hotfix`   | Urgent production fix (from `main`)       |

## 9. Saving your work

```
git status
git add <files>
git status
git commit -m "feat: IYD-12 add job application form"
```

- **Always** run `git status` before committing and check every file in the list.
- Commit message format: `type: JIRA-KEY description` (Conventional Commits).
- Never commit `node_modules`, `.next`, `dist`, `src/generated` or any real `.env` / `.env.local` file.

## 10. Pull requests

**Before opening a PR, run:**

```
pnpm lint
pnpm typecheck
pnpm build
pnpm format:check
```

**Rules:**

- PR title: `IYD-12: Apply for a job`
- Small PRs with **one purpose** each (aim for under ~400 changed lines)
- Fill in the PR template completely
- **Assignees:** yourself
- The **lead reviews and approves** every PR
- Reply to every review comment; all conversations must be resolved before merging

**Merging:**

| PR                          | Merge method              |
| --------------------------- | ------------------------- |
| Feature / fix -> `develop`  | **Squash and merge**      |
| Release `develop` -> `main` | **Create a merge commit** |
| Hotfix -> `main`            | **Create a merge commit** |

> Never squash a release into `main` - it breaks the connection between `main` and `develop`.

**After your PR is merged:**

```
git switch develop
git pull
```

## 11. Hotfixes (urgent production bugs)

```
git switch main
git pull
git switch -c hotfix/IYD-50-short-name
```

1. Fix the bug, then open a PR into `main` (merge commit).
2. After it is merged, open a PR from `main` into `develop`, so the fix is not lost in the next release.
