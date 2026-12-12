# iydeed ATS — Application Structure

> **This is the target structure, not a to-do list.**
> Create a folder only when the story that needs it starts.
> If something you need is not here, ask the lead before adding it.

Order: packages/ui → web-jobseeker → web-organization → web-platform-admin → backend

---

## 0. Whole project

```
Iydeed-ATS-UOM/
  apps/
    backend/               # NestJS API · :4000
    web-organization/      # Organization website · :3000
    web-jobseeker/         # Job seeker website · :3001
    web-platform-admin/    # Platform admin website · :3002
  packages/
    ui/                    # shared design + components (@iydeed/ui)
  docs/
    STRUCTURE.md           # this file
  .github/                 # CODEOWNERS, PR template, CI
  docker-compose.yml       # PostgreSQL :5433, Redis, Mailpit :8025
  pnpm-workspace.yaml      # workspace + shared library versions
  package.json             # commands for the whole project
  README.md                # what the project is
  CONTRIBUTING.md          # how we work
```

---

## 1. packages/ui

Only things used by **more than one website** go here.

```
packages/ui/
  package.json             # name: @iydeed/ui
  src/
    index.ts               # exports everything
    styles.css             # design tokens: colours, text, radius, shadow
    theme-provider.tsx     # light / dark / system
    page-header.tsx        # title, breadcrumb, actions
    page-content.tsx       # same width and padding on every page
    profile-menu.tsx       # avatar menu used by all three websites
    components/
      button.tsx
      input.tsx
      select.tsx
      checkbox.tsx
      dialog.tsx           # pop-up window over the page
      confirm-dialog.tsx   # ready-made "Are you sure?" pop-up
      toast.tsx            # short message after an action
      status-badge.tsx     # same colour for the same status everywhere
      avatar.tsx
      empty-state.tsx      # "nothing here yet"
    error-pages/
      not-found.tsx        # page not found design
      error-page.tsx       # "Try again" design
      access-denied.tsx    # not allowed design
```

**Added later, when a second website needs them:** table, tabs, stepper, file-upload, date-picker, switch, textarea, radio-group.

---

## 2. web-jobseeker

```
apps/web-jobseeker/
  package.json · next.config.ts · tsconfig.json
  eslint.config.mjs · postcss.config.mjs · .env.example
  src/
    app/
      layout.tsx               # html, font, theme
      globals.css              # shared tokens + scan this app
      not-found.tsx            # 404, back to Find jobs
      error.tsx                # error page, Try again
      (public)/                # no sign-in needed
        layout.tsx             # top bar + footer
        page.tsx               # /  Find jobs (home)
        jobs/
          [jobId]/             # job details
        companies/             # explore companies
          [companyId]/         # company page
      (auth)/                  # registration, full screen
        layout.tsx             # sign-in design, no menu
        sign-in/
        create-account/        # step 1
        verify-email/          # step 2
        setup-profile/         # step 3 + setup complete
        forgot-password/
      (portal)/                # after sign-in
        layout.tsx             # top bar + menu
        saved-jobs/
        profile/
        settings/
        talent-pool-consent/
          [entryId]/           # accept or decline
        jobs/
          [jobId]/
            apply/             # application form, submitted
        applications/          # my applications
          [applicationId]/
            layout.tsx         # job, stage tracker, Withdraw
            page.tsx           # current stage
            interviews/
              [roundId]/       # interview, assessment or online test
            offer/             # offer, accept, decline
            onboarding/        # onboarding form
    features/
      auth/  jobs/  companies/  jobseekers/  applications/
      talent-pool/  offers/  onboarding/
      interviews/
        interview/  assessment/  online-test/
    components/
      top-bar.tsx  mobile-menu.tsx  footer.tsx
    lib/
      api-client.ts            # the one way to call the backend
```

---

## 3. web-organization

```
apps/web-organization/
  (same root files as every app)
  src/
    app/
      layout.tsx  globals.css  not-found.tsx  error.tsx
      (auth)/                      # full screen, no menu
        layout.tsx
        sign-in/
        register/                  # organization registration
        accept-invitation/
          [token]/
        forgot-password/
      (portal)/                    # after sign-in
        layout.tsx                 # top bar + sidebar
        activate-subscription/
        (admin)/                   # ADMIN SIDEBAR
          overview/
          jobs/                    # all jobs + hiring requests tab
            hiring-requests/
              new/
          applicants/
            [applicantId]/
          hired-employees/
            [employeeId]/
          team/
          subscription/
          audit-logs/
          settings/
        (member)/                  # MEMBER SIDEBAR
          workspace/               # member home
          my-tasks/
          my-jobs/
          recent-activity/
          hiring-requests/
            [requestId]/           # Lead review
          create-job/
            [requestId]/           # job opening wizard
          screening/
            [jobId]/
              [applicationId]/     # CV screening
          shortlist/
            [jobId]/
          interview-scheduling/
            [jobId]/
              [roundId]/
          my-interviews/
            [interviewId]/
          feedback/
            [jobId]/
          offers/
            [jobId]/
          onboarding/
            [jobId]/
        jobs/
          [jobId]/                 # job workspace with tabs (shared)
        applications/
          [applicationId]/         # applicant record (shared)
        talent-pool/
        organization-profile/
        analytics/
        account/
    features/
      auth/  organizations/  members/  hiring-requests/  analytics/
      workspace/  jobs/  rounds/  activity/  billing/  applications/
      offers/  onboarding/  hired-employees/  integrations/
      discussions/  tasks/  talent-pool/
      interviews/
        scheduling/  my-interviews/  feedback/  assessment/  online-test/
    components/
      top-bar.tsx
      sidebar/
        sidebar.tsx  admin-menu.ts  member-menu.ts
    lib/
      api-client.ts
```

---

## 4. web-platform-admin

> No sign-in yet. `/v1/platform` endpoints must **not** go to a shared or live server until platform sign-in exists.

```
apps/web-platform-admin/
  (same root files as every app)
  src/
    app/
      layout.tsx                 # top bar + platform sidebar
      globals.css  not-found.tsx  error.tsx
      overview/
      organizations/
        [organizationId]/
      registrations/
        [registrationId]/
      subscriptions/
      plans/
      analytics/
      audit-logs/
    features/
      registrations/  organizations/  billing/  activity/
    components/
      top-bar.tsx
      sidebar/
        sidebar.tsx  platform-menu.ts
    lib/
      api-client.ts
```

---

## 5. backend

```
apps/backend/
  package.json · nest-cli.json · tsconfig.json · .env.example
  prisma/
    schema/
      schema.prisma  identity.prisma  organizations.prisma
      jobseekers.prisma  hiring.prisma  applications.prisma
      evaluation.prisma  offers.prisma  talent-pool.prisma
      billing.prisma  files.prisma  activity.prisma
    migrations/
    seed.ts                      # first Platform Admin, plans
  src/
    main.ts  app.module.ts
    config/                      # checks .env at start-up
    common/                      # error format, logging
    database/                    # PrismaService
    shared/
      files/  notifications/  activity-and-audit/
    modules/
      auth/
        auth.controller.ts
        google-auth.controller.ts
        services/  guards/  decorators/  tasks/  dto/
        access/
          account-permissions.ts   # account roles (244121T)
      jobs/
        access/
          job-permissions.ts       # job roles (244112R)
      applications/
        apply/  tracking/  manage/  screening/  pipeline/
      organizations/  members/  jobseekers/  hiring-requests/
      rounds/  interviews/  assessments/  offers/  onboarding/
      hired-employees/  talent-pool/  discussions/  tasks/
      billing/  integrations/  analytics/
```

---

## 6. Inside every feature and module

```
features/<name>/
  api.ts          # calls to the backend (the only place)
  types.ts        # data shapes
  components/     # small pieces, success and step screens
  views/          # what a page shows (one page = one view)

modules/<name>/
  <name>.module.ts
  <name>.service.ts                    # rules + database
  jobseeker-<name>.controller.ts       # /v1/jobseeker/…
  organization-<name>.controller.ts    # /v1/organization/…
  platform-<name>.controller.ts        # /v1/platform/…
  public-<name>.controller.ts          # /v1/public/… (no sign-in)
  dto/
```

Every request is checked in this order: **signed in → account role → job role** (job role only on `/v1/organization/jobs/:jobId/...`).
