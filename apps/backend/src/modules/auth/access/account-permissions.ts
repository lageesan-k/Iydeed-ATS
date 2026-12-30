
export const WEBSITE_ACCOUNT_TYPES = {
  JOB_SEEKER: ['JOB_SEEKER'],
  ORGANIZATION: ['ORGANIZATION_ADMIN', 'ORGANIZATION_MEMBER'],
  PLATFORM_ADMIN: ['PLATFORM_ADMIN'],
} as const;

export type WebsiteType = keyof typeof WEBSITE_ACCOUNT_TYPES;

export function canAccessWebsite(
  website: WebsiteType,
  accountType: string,
): boolean {
  return (
    WEBSITE_ACCOUNT_TYPES[website] as readonly string[]
  ).includes(accountType);
}
