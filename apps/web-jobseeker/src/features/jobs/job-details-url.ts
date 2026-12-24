export function getJobDetailsPath(jobId: string): string {
  return `/jobs/${encodeURIComponent(jobId)}`;
}

export function getCanonicalJobUrl(currentUrl: string, jobId: string): string {
  return new URL(getJobDetailsPath(jobId), currentUrl).toString();
}

export function getSafeExternalUrl(value: string | null): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString() : null;
  } catch {
    return null;
  }
}
