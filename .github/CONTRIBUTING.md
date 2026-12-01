# Contributing Guide — iydeed ATS

Welcome to the team. Read this guide before your first commit.

## 1. Project structure

```
Iydeed-ATS-UOM/
├── apps/
│   ├── web/              → Frontend (Next.js) — http://localhost:3000
│   └── api/              → Backend (NestJS)  — http://localhost:3001
├── .github/              → CODEOWNERS, PR template
├── docker-compose.yml    → Local services (PostgreSQL, Redis, Mailpit)
└── package.json          → Commands for the whole project
```

## 2. Requirements

- **Node.js 26 LTS** (from nodejs.org)
- **pnpm** (the version is in `package.json` → `packageManager`)
- **Docker Desktop**
- **Git** with an **SSH key** added to your GitHub account
- **VS Code** with these extensions: ESLint, Prettier, EditorConfig

> ⚠️ This project uses **pnpm only**. Never run `npm install` — it creates a second lock file and breaks version consistency.

## 3. First-time setup

Make sure **Docker Desktop** is running ("Engine running"), then:

```
git clone git@github.com:lageesan-k/Iydeed-ATS-UOM.git
cd Iydeed-ATS-UOM
pnpm install
Copy-Item apps/api/.env.example apps/api/.env
Copy-Item apps/web/.env.example apps/web/.env.local
docker compose up -d
pnpm dev
```

Open http://localhost:3000 (frontend) and http://localhost:3001 (backend).

### Local services (Docker)

| Service    | Address               | Used for                      |
| ---------- | --------------------- | ----------------------------- |
| PostgreSQL | `localhost:5433`      | Database                      |
| Redis      | `localhost:6379`      | Background job queue          |
| Mailpit    | http://localhost:8025 | Fake inbox — read test emails |

> The database uses port **5433** (not the default 5432), so it does not conflict with any PostgreSQL already installed on your computer.

| Command                  | What it does                           |
| ------------------------ | -------------------------------------- |
| `docker compose up -d`   | Start the services                     |
| `docker compose ps`      | Check they are running and healthy     |
| `docker compose logs -f` | Watch their logs                       |
| `docker compose stop`    | Pause them (data kept)                 |
| `docker compose down -v` | ⚠️ Delete all local data (fresh start) |

### Environment files

- `.env.example` files list the settings each app needs — they **are** committed.
- `apps/api/.env` and `apps/web/.env.local` hold your real values — they are **never** committed.
- Never put secrets in a `NEXT_PUBLIC_` setting: those are visible in the browser.
- Never share secrets by chat or email. Use the team password manager.

## 4. Daily commands

| Command                   | What it does                            |
| ------------------------- | --------------------------------------- |
| `docker compose up -d`    | Start the local services                |
| `pnpm install`            | Install all libraries (both apps)       |
| `pnpm dev`                | Run frontend + backend together         |
| `pnpm --filter web dev`   | Run only the frontend                   |
| `pnpm --filter api dev`   | Run only the backend                    |
| `pnpm lint`               | Check for code problems                 |
| `pnpm typecheck`          | Check for TypeScript errors             |
| `pnpm build`              | Build both apps for production          |
| `pnpm format`             | Format all files                        |
| `pnpm format:check`       | Check formatting without changing files |
| `pnpm --filter web add x` | Add library `x` to the frontend         |
| `pnpm --filter api add x` | Add library `x` to the backend          |

## 5. Branches

| Branch      | Purpose                                     | Deploys to (later) |
| ----------- | ------------------------------------------- | ------------------ |
| `main`      | **Production.** Only release and hotfix PRs | Production         |
| `develop`   | **Integration.** All feature PRs go here    | Staging            |
| `feat/...`  | One task, short-lived                       | —                  |
| `hotfix/..` | Urgent production fix                       | —                  |

Both `main` and `develop` are protected: **no direct pushes**, every change needs a pull request and the lead's approval.

## 6. Starting a task

Always start from the **latest** `develop`:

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

## 7. Saving your work

```
git status
git add <files>
git status
git commit -m "feat: IYD-12 add job application form"
```

- **Always** run `git status` before committing and check every file in the list.
- Commit message format: `type: JIRA-KEY description` (Conventional Commits).
- Never commit `node_modules`, `.next`, `dist` or any real `.env` file.

## 8. Pull requests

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

| PR                         | Merge method              |
| -------------------------- | ------------------------- |
| Feature / fix → `develop`  | **Squash and merge**      |
| Release `develop` → `main` | **Create a merge commit** |
| Hotfix → `main`            | **Create a merge commit** |

> Never squash a release into `main` — it breaks the connection between `main` and `develop`.

**After your PR is merged:**

```
git switch develop
git pull
git branch -d <your-branch>
git fetch --prune
```

## 9. Hotfixes (urgent production bugs)

```
git switch main
git pull
git switch -c hotfix/IYD-50-short-name
```
