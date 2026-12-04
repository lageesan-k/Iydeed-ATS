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
|   |       |-- common/      -> Small helpers (error format, logging)
|   |       |-- database/    -> Database connection (PrismaService) + /health/db
|   |       |-- shared/      -> Used by many features (files, notifications, activity history and audit log)
|   |       `-- modules/     -> FEATURES - one folder per feature (see section 7)
|   |-- web-company/         -> Company portal (Next.js)   - http://localhost:3000
|   |-- web-jobseeker/       -> Job seeker portal (Next.js) - http://localhost:3001
|   `-- web-platform-admin/  -> Platform admin (Next.js)   - http://localhost:3002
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
- Job seeker and company accounts are separate: one email can never be both.
- We always say **job seeker**. In code it is `jobseeker` (`web-jobseeker`, `/v1/jobseeker`, `JobseekerProfile`). Do not use "candidate" in new code.
- The platform admin portal (`web-platform-admin`) is for iydeed staff only.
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
Copy-Item apps/web-jobseeker/.env.example apps/web-jobseeker/.env.local
Copy-Item apps/web-platform-admin/.env.example apps/web-platform-admin/.env.local
docker compose up -d
pnpm db:migrate
pnpm dev
```

`pnpm db:migrate` creates the database tables on your computer. Check it worked: open http://localhost:4000/health/db - you should see `"database":"ok"`.

| App                | Address               |
| ------------------ | --------------------- |
| web-company        | http://localhost:3000 |
| web-jobseeker      | http://localhost:3001 |
| web-platform-admin | http://localhost:3002 |
| backend            | http://localhost:4000 |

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
| `pnpm --filter web-jobseeker dev`      | Run only the job seeker portal                                         |
| `pnpm --filter web-platform-admin dev` | Run only the platform admin portal                                     |
| `pnpm lint`                            | Check for code problems                                                |
| `pnpm typecheck`                       | Check for TypeScript errors                                            |
| `pnpm test`                            | Run unit tests                                                         |
| `pnpm --filter backend test:e2e`       | Run backend end-to-end tests (Docker must be running)                  |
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

## 7. Backend (NestJS)

### 7.1 Folders in `apps/backend/src/`

```
src/
|-- main.ts          -> Starts the app (/v1 prefix, CORS, helmet, validation)
|-- app.module.ts    -> Lists every module
|-- config/          -> Checks the .env settings at startup
|-- common/          -> Small helpers: error format, request logging
|-- database/        -> PrismaService + /health/db
|-- shared/          -> Used by many features
|   |-- files/               -> Uploads and safe downloads
|   |-- notifications/       -> Emails and reminders
|   `-- activity-and-audit/  -> Activity history and audit log
|-- modules/         -> FEATURES - one folder per feature
|   |-- auth/        -> Login, registration, guards
|   `-- jobs/        -> Jobs
`-- generated/       -> Prisma client (automatic, never commit)
```

Placeholders (empty folders with a `.gitkeep` file): `shared/files`, `shared/notifications`, `shared/activity-and-audit`, `modules/auth`, `modules/jobs`. When real code is added to one, delete its `.gitkeep` in the same PR. Other feature folders are created when their feature starts.

Never write your own upload, email, history or audit code - use the `shared/` modules.

### 7.2 Module list

Apart from the placeholders above, a module folder is created **when its feature starts**. Do not create other empty folders.

| Wave | Module            | Owns these tables                                                                               |
| ---- | ----------------- | ----------------------------------------------------------------------------------------------- |
| 1    | `auth`            | AppUser, PlatformStaff                                                                          |
| 1    | `organizations`   | Organization, OrganizationRegistration                                                          |
| 1    | `members`         | OrganizationMembership, MemberInvitation                                                        |
| 1    | `jobseekers`      | JobseekerProfile                                                                                |
| 2    | `hiring-requests` | HiringRequest                                                                                   |
| 2    | `jobs`            | Job, JobShareLink, ApplicationQuestion, ApplicationQuestionOption, JobAssignment                |
| 2    | `rounds`          | JobRound, RoundCriterion, RoundAssignment                                                       |
| 3    | `applications`    | Application, ApplicationAnswer, ApplicationAnswerOption, ApplicationRoundAttempt, RoundDecision |
| 3    | `discussions`     | (job messages - table added with the feature)                                                   |
| 3    | `tasks`           | Task                                                                                            |
| 4    | `assessments`     | AssessmentContent, AssessmentSubmission, AssessmentReview, AssessmentCriterionResult            |
| 4    | `interviews`      | Interview, InterviewParticipant, InterviewFeedback, InterviewFeedbackCriterion                  |
| 4    | `offers`          | Offer                                                                                           |
| 5    | `onboarding`      | OnboardingRequest, OnboardingItem, OnboardingResponse                                           |
| 5    | `employees`       | Employee, EmployeeSensitiveData                                                                 |
| 5    | `talent-pool`     | TalentPoolEntry, TalentPoolInvitation                                                           |
| 6    | `billing`         | Plan, PlanLimit, Subscription                                                                   |
| 6    | `integrations`    | IntegrationConnection                                                                           |
| 6    | `analytics`       | (none - reads other modules)                                                                    |

Shared modules (in `src/shared/`): `files` (File, FileAttachment), `notifications` (NotificationOutbox), `activity-and-audit` (Activity, AuditLog).

### 7.3 Inside a module

**Small module** - flat:

```
modules/offers/
|-- offers.module.ts
|-- offers.service.ts                  -> the rules
|-- jobseeker-offers.controller.ts     -> /v1/jobseeker/offers
|-- company-offers.controller.ts       -> /v1/company/offers
`-- dto/
    |-- create-offer.dto.ts            -> what comes IN
    |-- jobseeker-offer.response.ts    -> what goes OUT to job seekers
    `-- company-offer.response.ts      -> what goes OUT to companies
```

**Big module** (`jobs`, `applications`, `assessments`, `interviews`, `organizations`, `auth`) - one sub-folder per group of related actions:

```
modules/applications/
|-- applications.module.ts
|-- apply/        -> job seeker applies
|-- tracking/     -> job seeker sees own applications, withdraws
|-- manage/       -> company Applications tab, add a job seeker manually
|-- screening/    -> recommend, reject, shortlist
`-- pipeline/     -> round results, skip round, decisions (changes the stage)
```

Each sub-folder has its own `*.service.ts`, `*.controller.ts` and `dto/`. Start flat; split a service into sub-folders when it passes about **300 lines**.

**File names:**

| File       | Name pattern                    | Example                              |
| ---------- | ------------------------------- | ------------------------------------ |
| Controller | `<portal>-<name>.controller.ts` | `company-applications.controller.ts` |
| Service    | `<name>.service.ts`             | `screening.service.ts`               |

### 7.4 API URLs and controllers

These are **backend API** paths (called by the websites), not website pages. Full address: `http://localhost:4000` + the path.

| Area              | API path starts  | Example                                       |
| ----------------- | ---------------- | --------------------------------------------- |
| Login, register   | `/v1/auth/`      | `POST /v1/auth/jobseeker/login`               |
| Public (no login) | `/v1/public/`    | `GET /v1/public/jobs`                         |
| Job seeker        | `/v1/jobseeker/` | `POST /v1/jobseeker/applications`             |
| Company           | `/v1/company/`   | `POST /v1/company/applications/:id/reject`    |
| Platform (iydeed) | `/v1/platform/`  | `POST /v1/platform/organizations/:id/approve` |

**URL rules:**

- Plural nouns, kebab-case: `/company/hiring-requests`.
- No verbs for normal create/read/update/delete: `POST /company/jobs`, not `/company/jobs/create`.
- Actions that change state use `POST` + the action name: `POST /company/applications/:id/reject`.
- `PATCH` edits fields: `PATCH /company/jobs/:id`.
- Never put the company ID in the URL - it comes from the login.
- Nest one level at most: `/company/jobs/:jobId/applications`.
- Filters, sorting and pages go in the query: `?status=APPLIED&sort=-createdAt&page=1&limit=20`.
- Your own data needs no ID: `GET /jobseeker/profile`.
- Never put tokens or codes in a URL - send them in the body.

**Controllers:**

- Public endpoints live **inside their feature module** (e.g. `modules/jobs/public-jobs.controller.ts`). There is no `public` module.
- **One controller per portal** when the portals have different guards, actions or response shapes (e.g. `applications`).
- **One controller** when they are the same (e.g. `login`).
- Do not write `v1` in `@Controller()` - it is added automatically. Write `@Controller('company/jobs')`.

### 7.5 Module rules (must follow)

1. **A module queries only its own tables.** Need another module's data? Import that module and call its exported service. Never query its tables directly.
2. **No circular imports.** If `applications` uses `jobs`, then `jobs` must not use `applications`.
3. **Only `applications/pipeline` changes an application's status.** Assessments, interviews and offers ask it to.
4. **Every company query is filtered by `organizationId`.** A company must never see another company's data.
5. **Controllers are thin.** No Prisma in controllers - all logic and database work is in services.
6. **Shared code goes in `common/` or `shared/`.** Never copy helpers between modules.

### 7.6 Data in and out (DTOs)

- **Every request body and every query filter has a DTO** with `class-validator` rules (`@IsString()`, `@Length()`, ...). Unknown fields are rejected automatically.
- **Never return a full database row.** Use Prisma `select`, or a response DTO, so only safe fields go out.
- **Errors:** throw NestJS exceptions (`NotFoundException`, `ForbiddenException`, `ConflictException`, ...). The app turns them into the standard error format - never build error objects yourself.

### 7.7 Starting a new module

1. First PR: the **skeleton + contract** only - folders, empty endpoints and DTOs, no logic. Empty endpoints throw `NotImplementedException`.

```
git switch develop
git pull
git switch -c feat/IYD-30-jobs-skeleton
pnpm --filter backend exec nest g module modules/jobs --no-spec
pnpm --filter backend exec nest g service modules/jobs/jobs --flat --no-spec
pnpm --filter backend exec nest g controller modules/jobs/company-jobs --flat --no-spec
```

2. After it is merged, frontend and backend can work **at the same time** using the agreed URLs and DTOs.
3. Then build **one action per PR** (e.g. "create job", then "publish job").

## 8. Branches

| Branch      | Purpose                                     | Deploys to (later) |
| ----------- | ------------------------------------------- | ------------------ |
| `main`      | **Production.** Only release and hotfix PRs | Production         |
| `develop`   | **Integration.** All feature PRs go here    | Staging            |
| `feat/...`  | One task, short-lived                       | -                  |
| `hotfix/..` | Urgent production fix                       | -                  |

Both `main` and `develop` are protected: **no direct pushes**, every change needs an approved pull request. Merged branches are **kept** on GitHub (never delete them).

## 9. Starting a task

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

## 10. Saving your work

```
git status
git add <files>
git status
git commit -m "feat: IYD-12 add job application form"
```

- **Always** run `git status` before committing and check every file in the list.
- Commit message format: `type: JIRA-KEY description` (Conventional Commits).
- Never commit `node_modules`, `.next`, `dist`, `src/generated` or any real `.env` / `.env.local` file.

## 11. Pull requests

**Before opening a PR, run:**

```
pnpm lint
pnpm typecheck
pnpm test
pnpm --filter backend test:e2e
pnpm build
pnpm format:check
```

**Rules:**

- PR title: `IYD-12: Apply for a job`
- Small PRs with **one purpose** each (aim for under ~400 changed lines)
- Fill in the PR template completely
- **Assignees:** yourself
- Every PR needs an approval before merging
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

## 12. Hotfixes (urgent production bugs)

```
git switch main
git pull
git switch -c hotfix/IYD-50-short-name
```

1. Fix the bug, then open a PR into `main` (merge commit).
2. After it is merged, open a PR from `main` into `develop`, so the fix is not lost in the next release.
