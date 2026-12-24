export const JOBS_ROUTE = '/jobs';
export const JOBS_PER_PAGE = 20;
export const MAX_JOB_SEARCH_PAGE = 10_000;

export const jobFilters = [
  {
    key: 'category',
    label: 'Job category',
    options: [
      { value: 'Design', label: 'Design' },
      { value: 'Software Engineering', label: 'Software Engineering' },
      { value: 'Marketing', label: 'Marketing' },
      { value: 'Sales', label: 'Sales' },
      { value: 'Finance', label: 'Finance' },
      { value: 'Human Resources', label: 'Human Resources' },
      { value: 'Operations', label: 'Operations' },
      { value: 'Other', label: 'Other' },
    ],
  },
  { key: 'location', label: 'Location', options: [] },
  {
    key: 'employmentType',
    label: 'Employment type',
    options: [
      { value: 'FULL_TIME', label: 'Full-time' },
      { value: 'PART_TIME', label: 'Part-time' },
      { value: 'CONTRACT', label: 'Contract' },
      { value: 'INTERNSHIP', label: 'Internship' },
    ],
  },
  {
    key: 'workMode',
    label: 'Work mode',
    options: [
      { value: 'ON_SITE', label: 'On-site' },
      { value: 'REMOTE', label: 'Remote' },
      { value: 'HYBRID', label: 'Hybrid' },
    ],
  },
  { key: 'organization', label: 'Organization', options: [] },
  { key: 'industry', label: 'Organization industry', options: [] },
] as const;

export type JobFilterKey = (typeof jobFilters)[number]['key'];
export type JobSort = 'newest' | 'deadlineSoonest';

export function getPageNumber(parameters: URLSearchParams): number {
  const value = parameters.get('page') ?? '';
  if (!/^[1-9]\d*$/.test(value)) return 1;
  const parsedPage = Number(value);
  return Number.isSafeInteger(parsedPage) && parsedPage <= MAX_JOB_SEARCH_PAGE ? parsedPage : 1;
}

export function getDeadlineJobsQuery(parameters: URLSearchParams): URLSearchParams {
  const query = new URLSearchParams();
  const keyword = parameters.get('keyword')?.trim();
  if (keyword) query.set('keyword', keyword);

  for (const { key } of jobFilters) {
    for (const value of parameters.getAll(key)) query.append(key, value);
  }

  query.set('sort', 'deadlineSoonest');
  const page = getPageNumber(parameters);
  if (page > 1) query.set('page', String(page));
  return query;
}

export function getSort(parameters: URLSearchParams): JobSort {
  return parameters.get('sort') === 'deadlineSoonest' ? 'deadlineSoonest' : 'newest';
}

export function jobsHref(parameters: URLSearchParams): string {
  const query = parameters.toString();
  return query ? `${JOBS_ROUTE}?${query}` : JOBS_ROUTE;
}

export function getFilterOptionLabel(key: JobFilterKey, value: string): string {
  const filter = jobFilters.find((candidate) => candidate.key === key);
  return filter?.options.find((option) => option.value === value)?.label ?? value;
}

export function setFilterValue(
  parameters: URLSearchParams,
  key: JobFilterKey,
  value: string,
  selected: boolean,
): URLSearchParams {
  const next = new URLSearchParams(parameters);
  const values = next.getAll(key).filter((current) => current !== value);
  next.delete(key);
  for (const current of selected ? [...values, value] : values) {
    next.append(key, current);
  }
  next.delete('page');
  return next;
}

export function clearFilterValues(parameters: URLSearchParams): URLSearchParams {
  const next = new URLSearchParams(parameters);
  for (const { key } of jobFilters) next.delete(key);
  next.delete('page');
  return next;
}

export function removeFilterValue(
  parameters: URLSearchParams,
  key: JobFilterKey,
  value: string,
): URLSearchParams {
  const next = new URLSearchParams(parameters);
  const values = next.getAll(key).filter((current) => current !== value);
  next.delete(key);
  for (const current of values) next.append(key, current);
  next.delete('page');
  return next;
}
