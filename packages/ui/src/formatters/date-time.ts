export type DateTimeFormatOptions = {
  timeZone?: string;
};

const DEFAULT_TIME_ZONE = 'Asia/Colombo';
const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseDate(value: string | Date): Date {
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`Invalid date or timestamp: ${String(value)}`);
  }
  return date;
}

function parseDateOnly(value: string): Date | null {
  const match = DATE_ONLY_PATTERN.exec(value);
  if (!match) return null;

  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new RangeError(`Invalid calendar date: ${value}`);
  }
  return date;
}

export function formatDate(
  value: string | Date,
  { timeZone = DEFAULT_TIME_ZONE }: DateTimeFormatOptions = {},
): string {
  const date =
    typeof value === 'string' ? (parseDateOnly(value) ?? parseDate(value)) : parseDate(value);
  const dateOnly = typeof value === 'string' && DATE_ONLY_PATTERN.test(value);
  const parts = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: dateOnly ? 'UTC' : timeZone,
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value;
  return `${part('day')} ${part('month')} ${part('year')}`;
}

function formatUtcOffset(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'shortOffset',
  }).formatToParts(date);
  const offset = parts.find((part) => part.type === 'timeZoneName')?.value ?? 'GMT';
  const match = /^(?:GMT|UTC)(?:([+-])(\d{1,2})(?::?(\d{2}))?)?$/.exec(offset);
  if (!match) {
    throw new RangeError(`Could not determine UTC offset for time zone: ${timeZone}`);
  }
  const sign = match[1] ?? '+';
  const hours = (match[2] ?? '0').padStart(2, '0');
  const minutes = (match[3] ?? '00').padStart(2, '0');
  return `UTC${sign}${hours}:${minutes}`;
}

export function formatTime(
  value: string | Date,
  { timeZone = DEFAULT_TIME_ZONE }: DateTimeFormatOptions = {},
): string {
  const date = parseDate(value);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value;
  return `${part('hour')}:${part('minute')} ${part('dayPeriod')} (${formatUtcOffset(date, timeZone)})`;
}
