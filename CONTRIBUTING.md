# Contributing Guide - iydeed ATS

Welcome to the team. Read this guide before your first commit.

- **Where code goes:** [docs/STRUCTURE.md](docs/STRUCTURE.md) - the full target folder structure.
- **How we work:** this file.

## 1. Project structure

```
Iydeed-ATS-UOM/
|-- apps/                    -> things we RUN and DEPLOY
|   |-- backend/             -> Backend (NestJS)              - http://localhost:4000
|   |   |-- prisma/
|   |   |   |-- schema/      -> Database tables (one .prisma file per module)
|   |   |   `-- migrations/  -> Database change history (SQL)
|   |   `-- src/
|   |       |-- config/      -> Settings and their rules
|   |       |-- common/      -> Small helpers (error format, logging)
|   |       |-- database/    -> Database connection (PrismaService) + /health/db
|   |       |-- shared/      -> Used by many features (files, notifications, activity history and audit log)
|   |       `-- modules/     -> FEATURES - one folder per feature (see section 8)
|   |-- web-organization/    -> Organization website (Next.js) - http://localhost:3000
|   |-- web-jobseeker/       -> Job seeker website (Next.js)   - http://localhost:3001
|   `-- web-platform-admin/  -> Platform admin website (Next.js) - http://localhost:3002
|-- packages/                -> LIBRARIES the apps use (never deployed alone)
|   `-- ui/                  -> Shared UI components and design tokens (@iydeed/ui)
|-- docs/                    -> Reference documents (STRUCTURE.md)
|-- .github/                 -> CODEOWNERS, PR template, CI
|-- docker-compose.yml       -> Local services (PostgreSQL, Redis, Mailpit)
|-- pnpm-workspace.yaml      -> Workspace folders + shared library versions (catalog)
|-- package.json             -> Commands for the whole project
|-- README.md                -> What the project is, how to run it
`-- CONTRIBUTING.md          -> This guide
```

**The rules:**

- Runs on its own -> `apps/`. Used by other code -> `packages/`. Website -> name starts with `web-`.
- **Backend work** -> `apps/backend/`. **Screen work** -> `apps/web-<website>/`. **A component used by 2+ websites** -> `packages/ui/`.
- Job seeker and organization accounts are separate: one email can never be both.
- The platform admin website (`web-platform-admin`) is for iydeed staff only.
- Only the backend talks to the database. Websites always go through the backend.
- **Create a folder only when the story that needs it starts.** `docs/STRUCTURE.md` is the target, not a to-do list.

## 2. Naming

Use these words everywhere: code, screens, Jira, PRs and messages.

| Say                     | In code                                                 | Meaning                                                  | Never say           |
| ----------------------- | ------------------------------------------------------- | -------------------------------------------------------- | ------------------- |
| **job seeker**          | `jobseeker` (`web-jobseeker`, `/v1/jobseeker`)          | A person looking for jobs                                | candidate, user     |
| **applicant**           | `applicant` / `application`                             | A job seeker who has applied to a job of an organization | candidate           |
| **organization**        | `organization` (`web-organization`, `/v1/organization`) | A company that hires through iydeed (the tenant)         | company, employer   |
| **organization member** | `member`                                                | A person who works inside an organization's account      | recruiter, employee |
| **Organization Admin**  | `ORGANIZATION_ADMIN`                                    | Member who manages the organization's account            | owner, HR admin     |
| **hired employee**      | `hired-employees`                                       | An applicant who accepted an offer and joined            | employee, new hire  |
| **Platform Admin**      | `platform`                                              | iydeed staff                                             | super admin         |

> "Explore companies" on the job seeker website is screen text only. In code it is still `companies/` (job seeker side) and `organizations` (backend).

## 3. Requirements

- **Node.js 26 LTS** (from nodejs.org)
- **pnpm** (the version is in the root `package.json` -> `packageManager`)
- **Docker Desktop**
- **Git** with an **SSH key** added to your GitHub account
- **VS Code** with these extensions: ESLint, Prettier, EditorConfig, Prisma, Tailwind CSS IntelliSense
- In VS Code, turn on **File -> Auto Save**

> This project uses **pnpm only**. Never run `npm install` - it creates a second lock file and breaks version consistency.

## 4. First-time setup

Make sure **Docker Desktop** is running ("Engine running"), then:

```
git clone git@github.com:lageesan-k/Iydeed-ATS-UOM.git
cd Iydeed-ATS-UOM
pnpm install
Copy-Item apps/backend/.env.example apps/backend/.env
Copy-Item apps/web-organization/.env.example apps/web-organization/.env.local
Copy-Item apps/web-jobseeker/.env.example apps/web-jobseeker/.env.local
Copy-Item apps/web-platform-admin/.env.example apps/web-platform-admin/.env.local
docker compose up -d
pnpm db:migrate
pnpm dev
```

`pnpm db:migrate` creates the database tables on your computer. Check it worked: open http://localhost:4000/health/db - you should see `"database":"ok"`.

| App                | Address               |
| ------------------ | --------------------- |
| web-organization   | http://localhost:3000 |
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

> In development, every email goes to **Mailpit only**. Never send to real email addresses.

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
- When `.env.example` changes, update your own `.env` / `.env.local` to match.
- Never put secrets in a `NEXT_PUBLIC_` setting: those are visible in the browser.
- Never share secrets by chat or email. Use the team password manager.

## 5. Daily commands

| Command                                | What it does                                                           |
| -------------------------------------- | ---------------------------------------------------------------------- |
| `docker compose up -d`                 | Start the local services                                               |
| `pnpm install`                         | Install all libraries                                                  |
| `pnpm db:migrate`                      | Apply new database migrations + generate the client (after every pull) |
| `pnpm --filter backend db:seed`        | Add the development organization used by job drafts                    |
| `pnpm dev`                             | Run everything together                                                |
| `pnpm --filter backend dev`            | Run only the backend                                                   |
| `pnpm --filter web-organization dev`   | Run only the organization website                                      |
| `pnpm --filter web-jobseeker dev`      | Run only the job seeker website                                        |
| `pnpm --filter web-platform-admin dev` | Run only the platform admin website                                    |
| `pnpm lint`                            | Check for code problems                                                |
| `pnpm typecheck`                       | Check for TypeScript errors                                            |
| `pnpm test`                            | Run unit tests                                                         |
| `pnpm --filter backend test:e2e`       | Run backend end-to-end tests (Docker must be running)                  |
| `pnpm build`                           | Build everything for production                                        |
| `pnpm format`                          | Format all files                                                       |
| `pnpm format:check`                    | Check formatting without changing files                                |
| `pnpm --filter <name> add x`           | Add library `x` to one app (e.g. `backend`, `web-organization`)        |
| `pnpm db:generate`                     | Regenerate the Prisma client only                                      |
| `pnpm db:studio`                       | Open Prisma Studio to view data in the browser                         |
| `pnpm db:migration:new --name add_xxx` | Create a new migration file after changing a `.prisma` file            |

> **Low memory?** If `pnpm build` crashes with `FATAL ERROR ... MarkCompactCollector`, build one app at a time: `pnpm -r --workspace-concurrency=1 build`

### After every `git pull`

```
docker compose up -d
pnpm install
pnpm db:migrate
```

## 6. Shared UI and library versions

- Shared components live in `packages/ui` and are imported from `@iydeed/ui`.
- Build a component inside your website first. Move it to `packages/ui` only when a second website needs it.
- `packages/ui` must not call the backend or import `next/link` - data comes in through props.
- Main library versions (Next.js, React, TypeScript, Tailwind, Prisma) are set once in `pnpm-workspace.yaml` under `catalog:`.
  In a `package.json`, write `"catalog:"` instead of a version number. Never upgrade one app alone.

## 7. Database (Prisma)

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

## 8. Backend (NestJS)

### 8.1 Folders in `apps/backend/src/`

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
|   |-- auth/        -> Sign up, sign in, email verification, guards, account permissions
|   `-- jobs/        -> Jobs, job permissions
`-- generated/       -> Prisma client (automatic, never commit)
```

Placeholders (empty folders with a `.gitkeep` file): `shared/files`, `shared/notifications`, `shared/activity-and-audit`, `modules/jobs`. When real code is added to one, delete its `.gitkeep` in the same PR. Other feature folders are created when their feature starts.

Never write your own upload, email, history or audit code - use the `shared/` modules.

### 8.2 Module list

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
| 5    | `hired-employees` | Employee, EmployeeSensitiveData                                                                 |
| 5    | `talent-pool`     | TalentPoolEntry, TalentPoolInvitation                                                           |
| 6    | `billing`         | Plan, PlanLimit, Subscription                                                                   |
| 6    | `integrations`    | IntegrationConnection                                                                           |
| 6    | `analytics`       | (none - reads other modules)                                                                    |

Shared modules (in `src/shared/`): `files` (File, FileAttachment), `notifications` (NotificationOutbox), `activity-and-audit` (Activity, AuditLog).

### 8.3 Inside a module

**Small module** - flat:

```
modules/offers/
|-- offers.module.ts
|-- offers.service.ts                  -> the rules
|-- jobseeker-offers.controller.ts     -> /v1/jobseeker/offers
|-- organization-offers.controller.ts  -> /v1/organization/offers
`-- dto/
    |-- create-offer.dto.ts            -> what comes IN
    |-- jobseeker-offer.response.ts    -> what goes OUT to job seekers
    `-- organization-offer.response.ts -> what goes OUT to organizations
```

**Big module** (`jobs`, `applications`, `assessments`, `interviews`, `organizations`, `auth`) - one sub-folder per group of related actions:

```
modules/applications/
|-- applications.module.ts
|-- apply/        -> job seeker applies
|-- tracking/     -> job seeker sees own applications, withdraws
|-- manage/       -> organization Applications tab
|-- screening/    -> recommend, reject, shortlist
`-- pipeline/     -> round results, skip round, decisions (the ONLY place that changes the status)
```

Each sub-folder has its own `*.service.ts`, `*.controller.ts` and `dto/`. Start flat; split into sub-folders when the module grows.

**File names:**

| File       | Name pattern                     | Example                                   |
| ---------- | -------------------------------- | ----------------------------------------- |
| Controller | `<website>-<name>.controller.ts` | `organization-applications.controller.ts` |
| Service    | `<name>.service.ts`              | `screening.service.ts`                    |

### 8.4 API URLs and controllers

These are **backend API** paths (called by the websites), not website pages. Full address: `http://localhost:4000` + the path.

| Area              | API path starts     | Example                                         |
| ----------------- | ------------------- | ----------------------------------------------- |
| Sign up, sign in  | `/v1/auth/`         | `POST /v1/auth/signin`                          |
| Public (no login) | `/v1/public/`       | `GET /v1/public/jobs`                           |
| Job seeker        | `/v1/jobseeker/`    | `POST /v1/jobseeker/applications`               |
| Organization      | `/v1/organization/` | `POST /v1/organization/applications/:id/reject` |
| Platform (iydeed) | `/v1/platform/`     | `POST /v1/platform/organizations/:id/approve`   |

**Controllers:**

- Public endpoints live **inside their feature module** (e.g. `modules/jobs/public-jobs.controller.ts`). There is no `public` module.
- **One controller per website** when the websites have different guards, actions or response shapes (e.g. `applications`).
- **One controller** when they are the same (e.g. `auth`: sign up and sign in work the same for every account type, so the path is `/v1/auth/signup`, never `/v1/auth/jobseeker/...`).
- Do not write `v1` in `@Controller()` - it is added automatically. Write `@Controller('organization/jobs')`.
- Actions inside one job always use `/v1/organization/jobs/:jobId/...` so the job permission check can find the job.

> `/v1/platform/` endpoints must **not** be deployed to a shared or live server until platform sign-in exists.

### 8.5 Who can do what (permissions)

Every request passes three checks, in this order:

| #   | Check          | Question                                       | Where                                        |
| --- | -------------- | ---------------------------------------------- | -------------------------------------------- |
| 1   | `AuthGuard`    | Is the person signed in?                       | `modules/auth/guards/`                       |
| 2   | Account access | Does their **account role** allow this action? | `modules/auth/access/account-permissions.ts` |
| 3   | Job access     | Does their **role on this job** allow it?      | `modules/jobs/access/job-permissions.ts`     |

- **Account roles** (permanent): Job Seeker, Organization Admin, Organization Member, Platform Admin. Owner: **244121T**.
- **Job roles** (per job): Lead, Associate (with extra permissions), Interviewer. Owner: **244112R**.
- The permission lists are **`.ts` files**, not database tables. To change who can do what, edit the list - never write role checks inside a service.
- Mark each endpoint with one decorator:
  - `@Public()` - no sign-in needed
  - `@AccountAction('...')` - checked against the account role list
  - `@JobAction('...')` - also checked against the job role list
- The websites never decide permissions. They ask `GET /v1/auth/me` and show only what `myActions` allows. The backend checks again on every request.

### 8.6 Module guidelines

1. **A module changes only its own tables.** To **show** related data (e.g. job title, organization name), read it with a Prisma `select` across relations. To **change** another module's data, or to use its rules (e.g. "is this job open?"), call that module's exported service.
2. **Shared code goes in `common/` or `shared/`.** Do not copy helpers between modules.
3. **Only `applications/pipeline` changes an application's status.** Other modules call it.
4. **`auth` owns accounts** for every account type: email, password, email verification, sign in, account status. Other modules store details about the person (job seeker profile, organization, admin profile) and never create or change accounts themselves.

### 8.7 Starting a new module

1. First PR: the **skeleton + contract** only - folders, empty endpoints and DTOs, no logic. Empty endpoints throw `NotImplementedException`.

```
git switch develop
git pull
git switch -c feat/IYD-30-jobs-skeleton
pnpm --filter backend exec nest g module modules/jobs --no-spec
pnpm --filter backend exec nest g service modules/jobs/jobs --flat --no-spec
pnpm --filter backend exec nest g controller modules/jobs/organization-jobs --flat --no-spec
```

2. After it is merged, frontend and backend can work **at the same time** using the agreed URLs and DTOs.
3. Then build **one action per PR** (e.g. "create job", then "publish job").

## 9. Frontend (Next.js)

### 9.1 Folders in each website

```
apps/web-<website>/src/
|-- app/                 -> ADDRESSES (URLs) and page assembly only
|   |-- layout.tsx       -> html, font, theme
|   |-- globals.css      -> imports @iydeed/ui styles + scans this app
|   |-- not-found.tsx    -> 404 page (uses the @iydeed/ui design)
|   |-- error.tsx        -> error page (uses the @iydeed/ui design)
|   `-- (groups)/        -> see the table below
|-- features/            -> the WORK: one folder per feature
|-- components/          -> pieces shared by many features in this website (top bar, sidebar)
`-- lib/
    `-- api-client.ts    -> the ONE way to call the backend
```

| Website              | Route groups                                                                     |
| -------------------- | -------------------------------------------------------------------------------- |
| `web-jobseeker`      | `(public)` anyone · `(auth)` sign in / create account · `(portal)` after sign-in |
| `web-organization`   | `(auth)` · `(portal)` with `(admin)` and `(member)` inside                       |
| `web-platform-admin` | no groups yet (no sign-in yet)                                                   |

- The brackets are not part of the URL: `app/(portal)/profile/page.tsx` -> `/profile`.
- Feature names match the backend modules: `features/jobs` <-> `modules/jobs`.
- Full tree for every website: [docs/STRUCTURE.md](docs/STRUCTURE.md).

### 9.2 Inside a feature

```
features/jobs/
|-- components/          -> cards, forms, lists, success and step screens
|-- views/               -> what a page shows (one page = one view)
|-- api.ts               -> calls to the backend (the only place)
`-- types.ts             -> data shapes
```

Big features can be split into sub-folders by area (e.g. `interviews/assessment/`, `interviews/online-test/`).

### 9.3 Frontend rules

1. **One route folder = one address.** A new folder in `app/` means a new URL.
2. **Pages have no logic.** `page.tsx` only shows a view from `features/`.
3. **Only `api.ts` calls the backend**, always through `lib/api-client.ts`. Never call `fetch` in a page or component.
4. **Addresses use IDs, not names:** `/jobs/[jobId]`, never `/jobs/frontend-developer`.
5. **Success and step screens are components, not routes.** A status (Submitted, Closed) shows inside the page.
6. **Sub-page or dialog?** Opened from an email link, or has its own content -> sub-page. Small form -> dialog.
7. **Same name everywhere:** the Figma screen, the route folder, the feature and the backend module use the words from section 2.

### 9.4 Styling

- `packages/ui/src/styles.css` holds all design tokens and the shared component styles (`iy-*`).
- Pages use Tailwind for layout only (flex, grid, gap, padding, width).
- Colors, text sizes, corner radius and shadows come only from token classes:
  - Colors: `bg-primary`, `text-text-secondary`, `border-border`, `bg-bg-section`
  - Text: `text-page-heading`, `text-section-heading`, `text-card-title`, `text-body`, `text-small`, `text-caption`
  - Shape: `rounded-control`, `rounded-card`, `rounded-dialog`, `shadow-card`
  - Icons come only from `lucide-react` (no hand-drawn or copied `<svg>`). Size `18` in sidebars and lists, `20` in the top bar, `strokeWidth={1.75}`. Icons always have `aria-hidden="true"`; the button or link carries the label.
- Spacing uses Tailwind's normal scale (`p-4`, `gap-2`); it already matches our tokens.
- Pages use role colors only. `neutral-*` colors are for `styles.css` only.
- Not allowed:
  - Square-bracket values: `bg-[#c2410c]`, `text-[15px]`
  - Page-specific CSS files
  - Styling with IDs
  - Restyling shared components with Tailwind classes
- Watch out: `text-body` is the text **size**; `text-text-body` is the text **color**.
- If the same block appears on two pages, make it a component.
- New token? Add it to `styles.css` in the same PR, never a raw value on the page.

## 10. Branches

| Branch      | Purpose                                     | Deploys to (later) |
| ----------- | ------------------------------------------- | ------------------ |
| `main`      | **Production.** Only release and hotfix PRs | Production         |
| `develop`   | **Integration.** All feature PRs go here    | Staging            |
| `feat/...`  | One task, short-lived                       | -                  |
| `hotfix/..` | Urgent production fix                       | -                  |

Both `main` and `develop` are protected: **no direct pushes**, every change needs an approved pull request. Merged branches are **kept** on GitHub (never delete them).

## 11. Starting a task

Always start from the **latest** `develop`, on a **new** branch (never reuse an old one):

```
git switch develop
git pull
git switch -c feat/IYD-12-apply-for-job
```

- **One Jira sub-task = one branch = one PR.** Use the sub-task's key in the branch name.
- Move your sub-task to **In Progress** when you start and to **In Review** when you open the PR. Only the lead moves it to **Done**.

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

## 12. Saving your work

```
git status
git add <files>
git status
git commit -m "feat: IYD-12 add job application form"
```

- **Always** run `git status` before committing and check every file in the list.
- Commit message format: `type: JIRA-KEY description` (Conventional Commits).
- Never commit `node_modules`, `.next`, `dist`, `src/generated` or any real `.env` / `.env.local` file.

## 13. Pull requests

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
- Do not merge while CI is red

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

## 14. Hotfixes (urgent production bugs)

```
git switch main
git pull
git switch -c hotfix/IYD-50-short-name
```

1. Fix the bug, then open a PR into `main` (merge commit).
2. After it is merged, open a PR from `main` into `develop`, so the fix is not lost in the next release.
