// One row in the "continue your draft?" dialog.
export class JobDraftSummaryResponse {
  id!: string;
  title!: string;
  updatedAt!: string;

  static fromJob(job: { id: string; title: string; updatedAt: Date }): JobDraftSummaryResponse {
    return { id: job.id, title: job.title, updatedAt: job.updatedAt.toISOString() };
  }
}
