This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Find jobs URL contract

The public job-results route is `/jobs`. Search and filter state is serialized in
the query string so it can be shared and restored with browser Back and Forward.

| Parameter        | Meaning                                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------------------- |
| `keyword`        | Search text                                                                                                         |
| `location`       | Location criterion. Repeated values are ORed; the home/search location and Location filter use this same parameter. |
| `category`       | Repeated job-category values, ORed within this filter                                                               |
| `employmentType` | Repeated employment types, ORed within this filter                                                                  |
| `workMode`       | Repeated work modes, ORed within this filter                                                                        |
| `organization`   | Repeated organization values, ORed within this filter                                                               |
| `industry`       | Repeated organization-industry values, ORed within this filter                                                      |
| `sort`           | `newest` (default) or `deadlineSoonest`                                                                             |
| `page`           | Positive, one-based page number; defaults to `1`                                                                    |

Different filter groups are ANDed together. A filter/search/sort change resets
`page` to `1`. Pagination uses 20 results per page. Clear filters removes all six
filter parameters, including `location`, while preserving `keyword` and `sort`.

Find-jobs uses the backend public search API documented in
[the backend README](../backend/README.md#provisional-public-jobs-api) for
`deadlineSoonest`. It shows loading, error, and successful empty states from
that request. The `newest` sort remains unavailable and is not substituted
with publication or update timestamps. The home/latest-jobs feed is not
connected; its component preserves the supplied API order because no
publication date is present in the current job-card contract. The job-details
page uses the backend public details endpoint. The current
development database has no jobs or organizations, so populated-data
integration verification remains pending.

The `newest` default remains in the URL contract, but the backend cannot serve
it until a publication timestamp exists. Pages are limited to 10,000 and
out-of-range result pages are clamped by the API. Facet data, organization
logos, skills/keywords, and publication dates remain pending shared data contracts.
On the details page, authentication, application status/links, persistent
saving, and the company-page destination are not connected. Missing
application-requirements fields are shown as “Not provided” rather than being
assumed to mean “No” or “None”. The details response reports whether a job is
accepting applications; closed or expired jobs retain their public details and
show a closed-position banner with an unfiltered link to `/jobs`.

### Saved jobs (US-013/US-014; authenticated integration pending)

Job cards and job details share the `SavedJobsProvider` state seam and
`SaveJobButton`. In this app the provider defaults to `unavailable`: no user is
assumed signed in and no persistence is simulated. Save is disabled until a
real authenticated adapter is supplied. The adapter contract loads saved-job
summaries and supports idempotent save/unsave calls. The Saved jobs page keeps
loading, error, unavailable-auth, and genuine empty states separate; it uses
the server-provided save order and availability state. Successful removals
update the shared list state only after the adapter operation resolves.

The backend schema and service are prepared, but the reviewed migration has not
been applied and no authenticated HTTP API is available. The Saved jobs page
therefore reports unavailable access with the current root provider. Real
authentication, HTTP integration, sign-in resumption, application actions, and
end-to-end account-isolation verification remain pending. The treatment of
existing saves for postings that become private or restricted remains pending
team agreement; those postings are currently omitted from the list response.
