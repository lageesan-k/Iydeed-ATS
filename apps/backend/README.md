<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ pnpm install
```

## Compile and run the project

```bash
# development
$ pnpm run start

# watch mode
$ pnpm run start:dev

# production mode
$ pnpm run start:prod
```

## Run tests

```bash
# unit tests
$ pnpm run test

# e2e tests
$ pnpm run test:e2e

# test coverage
$ pnpm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ pnpm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Observability

In production applications, observability is essential for understanding how your system behaves, detecting issues early, and maintaining reliable performance.

[NestJS Observe](https://observe.nestjs.com) automatically instruments your NestJS application, giving you deep visibility into your system with minimal setup:

- **Distributed tracing:** Follow requests across services and understand how they flow through your system.
- **Waterfall analysis:** Visualize request execution and identify slow operations, bottlenecks, and unexpected delays.
- **Performance analysis:** Analyze application performance in real time and quickly pinpoint areas that need optimization.
- **Metrics:** Track key application and infrastructure metrics to understand system health and performance trends.
- **Logging:** Centralize and correlate logs with traces and other telemetry to make debugging easier.
- **Error tracking:** Detect errors quickly and investigate their root causes with the surrounding context.
- **SLA monitoring:** Track service-level objectives and identify when your application is approaching or exceeding defined thresholds.
- **Alarms and alerts:** Set up alerts for critical errors, performance degradation, SLA violations, and other anomalies so your team can react quickly.

To add it to this project, run this and approve the code it prints at [observe.nestjs.com/link](https://observe.nestjs.com/link) - signing up for free if you have no account:

```bash
$ npx @nestjs/observe link
```

It installs `@nestjs/observe`, wires it into `AppModule` and `main.ts`, and writes the app key and secret into `.env`, which every `nest start` script (`start`, `start:dev`, `start:debug`) then loads. In production, set `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET` in the environment instead.

Or do it by hand:

```bash
$ pnpm install @nestjs/observe
```

Then follow the [setup guide](https://docs.nestjs.com/observability/sdk) - it takes a single import and an app key.

The free plan needs no payment details and covers 300,000 events a month. You can also browse the [live demo](https://www.observe-demo.nestjs.com/dashboard) first - the whole dashboard over a busy service's data, with nothing to install.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Auto-instrument your application with [NestJS Observe](https://observe.nestjs.com). Distributed tracing, metrics, and logging made easy. Error tracking and performance monitoring for your NestJS applications.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).

## Provisional public jobs API

`GET /v1/jobs` is an anonymous read-only search endpoint. It uses the Job Seeker
URL parameter names: `keyword`, repeated `location`, `category`,
`employmentType`, `workMode`, `organization`, and `industry`, plus `sort` and
`page`. Repeated values are ORed within their filter; different filters are
ANDed. Location is one criterion, whether it came from the home-page search or
the results-page Location filter.

The endpoint currently supports `sort=deadlineSoonest` and returns 20 items per
page (default page `1`). Page values are bounded to 10,000 and requests beyond
the last result page are clamped to that page (or page `1` for no results), so
an out-of-range query does not create a large offset. Deadlines are ordered
ascending with null deadlines last, then ID ascending as a stable tie-breaker.
Matching is case-insensitive
substring matching for `keyword` against job title or organization display
name, and for location, organization, and industry values. Category,
employment type, and work mode use exact values. `keyword` is limited to 150
characters; each repeated value is limited to 150 characters and 20 values.

Results include only the job card fields available in the current schema:
`id`, `title`, `category`, `location`, `employmentType`, `workMode`,
`applicationDeadline`, and organization `displayName`/`industry`. The response
shape is `{ items, total, page, pageSize, sort }`. Invalid query parameters
return the backend's standard validation error.

`GET /v1/jobs/:jobId` returns public job details for a UUID. It permits
`PUBLISHED` and `CLOSED` jobs when their organization is `APPROVED` and
`ACTIVE`; unlike listing, it does not exclude jobs based on their application
deadline. Drafts and jobs under ineligible organizations return 404. The
response includes job description/requirement fields, the organization website,
and only its city, province, and country code (not the registration street or
postal address). Salary values are included only when
`showSalaryToJobSeekers=true`. `acceptingApplications` is true only for
`PUBLISHED` jobs whose deadline is null or is today/future in `APP_TIMEZONE`.
The deadline date remains open throughout that date; `CLOSED` jobs are never
accepting applications, even when their deadline is in the future.

The schema has no publication date, organization logo, required-skills field,
or application-requirements fields. The details response reports those as
unavailable (`publishedAt`, `logoUrl`, `requiredSkills`, and the individual
application-requirement values are `null`); it does not fabricate values.
Application/sign-in state, application links, saved-job state, and company-page
links are not part of this public endpoint.

Eligibility is currently `Job.status=PUBLISHED`, organization
`registrationStatus=APPROVED` and `operationalStatus=ACTIVE`, and either no
application deadline or a deadline on/after today's date in `APP_TIMEZONE`.

The frontend defaults `sort` to `newest`; this API returns `501 Not
Implemented` for `sort=newest` (including when omitted) until a real
publication timestamp exists. The Find jobs frontend currently calls this API
only when `sort=deadlineSoonest`; it explicitly leaves `newest` unavailable
rather than substituting another order. Home/latest jobs and latest-jobs
ordering remain pending a publication-date contract. Do not substitute
`createdAt` or `updatedAt`. Organization logos and skill/keyword search also
remain pending their data/API contracts.

### Development database verification

On 2026-12-24, `/health/db` returned `ok`. Read-only aggregate queries found
zero jobs and zero organizations in the connected development database, so the
eligible published/open count was also zero. `GET /v1/jobs?sort=deadlineSoonest`
returned HTTP 200 with `total: 0`; a multi-filter request for page 2 also
returned HTTP 200 with `total: 0` and `page: 2`.

No fixtures or mock production data were inserted. Because there are no rows,
the live database could not verify matching eligible records, exclusions,
filter combinations against data, result counts above zero, deadline order,
stable ties, or the 20/21 pagination boundary. Focused service tests verify the
query conditions and ordering arguments; live data verification remains
blocked until the development database contains approved organization/job
records. The empty database also prevents live verification of eligible job
details and salary visibility.

The Job Details page consumes `GET /v1/jobs/:jobId`. Find-jobs search consumes
`GET /v1/jobs` for the supported deadline sort; home/latest jobs are not yet
integrated with a latest-jobs endpoint or publication ordering.
Remaining US-009/US-010 dependencies are the publication timestamp and working
`newest` default, organization logo data, skills/keywords search data, and
populated-database verification. US-011 still depends on authentication,
application-status/application-form, persistent saved-job, and company-page
contracts. Do not invent routes or data to close these gaps.

### Saved-jobs contract (US-013/US-014; authenticated HTTP integration pending)

The Prisma schema now defines a `SavedJob` join model and relation arrays on
`AppUser` and `Job`. The create-only migration exists but has not been applied:

```prisma
model SavedJob {
  jobSeekerId String   @map("job_seeker_id") @db.Uuid
  jobId       String   @map("job_id") @db.Uuid
  savedAt     DateTime @default(now()) @map("saved_at") @db.Timestamptz(3)

  jobSeeker AppUser @relation(fields: [jobSeekerId], references: [id], onDelete: Cascade)
  job       Job     @relation(fields: [jobId], references: [id], onDelete: Cascade)

  @@id([jobSeekerId, jobId])
  @@index([jobSeekerId, savedAt])
  @@index([jobId])
  @@map("saved_jobs")
}
```

The composite primary key prevents duplicate saves. The authenticated identity
must resolve to a verified, active `JOB_SEEKER`; never accept a seeker ID from
the request.

Proposed authenticated endpoints:

- `GET /v1/me/saved-jobs` returns safe public job-card fields and `savedAt`,
  ordered by `savedAt` descending and `jobId` ascending. It includes public
  closed and expired jobs, with `acceptingApplications` computed using the
  same status and `APP_TIMEZONE` deadline rules as job details.
- `PUT /v1/me/saved-jobs/:jobId` idempotently creates a save.
- `DELETE /v1/me/saved-jobs/:jobId` removes a save and is safe to repeat,
  including after a job closes or expires.

New saves are allowed only for `PUBLISHED` jobs under `APPROVED` and `ACTIVE`
organizations, with no deadline or a deadline on/after today's date in
`APP_TIMEZONE`. Thus jobs due today remain saveable all day; closed, expired,
draft, private, and suspended postings cannot be newly saved. Existing saves
remain when jobs close or expire. Whether and how US-014 returns an existing
save after the job or organization becomes private is pending team agreement;
the current service omits jobs that are not public (`PUBLISHED` or `CLOSED`
under an `APPROVED` and `ACTIVE` organization) and does not expose their data.

`SavedJobsService` implements account-scoped retrieval, save, and unsave
operations for a verified job seeker ID supplied by trusted server-side code.
No HTTP controller or authentication integration is implemented. Do not accept
a seeker ID from a request; endpoint integration depends on the real
job-seeker session/current-user contract. Database persistence also depends on
applying the reviewed migration with approval.
