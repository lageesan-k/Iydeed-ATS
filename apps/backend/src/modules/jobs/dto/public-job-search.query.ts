import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  EMPLOYMENT_TYPES,
  JOB_CATEGORIES,
  MAX_PUBLIC_JOBS_PAGE,
  WORK_MODES,
} from '../jobs.constants';
import type { EmploymentType, JobCategory, WorkMode } from '../jobs.constants';

const MAX_FILTER_VALUES = 20;

function toTrimmedValues(value: unknown): unknown {
  if (value === undefined) return undefined;
  // Query parsers provide either one string or an array for repeated parameters.
  const values = Array.isArray(value) ? value : [value];
  return values.map((item) => (typeof item === 'string' ? item.trim() : item));
}

function repeatableString(maxLength = 150) {
  return applyDecorators(
    Transform(({ value }) => toTrimmedValues(value)),
    IsOptional(),
    IsArray(),
    ArrayMaxSize(MAX_FILTER_VALUES),
    IsString({ each: true }),
    IsNotEmpty({ each: true }),
    MaxLength(maxLength, { each: true }),
  );
}

export class PublicJobSearchQueryDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsOptional()
  @IsString()
  @MaxLength(150)
  keyword?: string;

  @repeatableString()
  location?: string[];

  @repeatableString()
  @IsIn(JOB_CATEGORIES, { each: true })
  category?: JobCategory[];

  @repeatableString()
  @IsIn(EMPLOYMENT_TYPES, { each: true })
  employmentType?: EmploymentType[];

  @repeatableString()
  @IsIn(WORK_MODES, { each: true })
  workMode?: WorkMode[];

  @repeatableString()
  organization?: string[];

  @repeatableString()
  industry?: string[];

  @IsOptional()
  @IsIn(['newest', 'deadlineSoonest'])
  sort?: 'newest' | 'deadlineSoonest';

  @Transform(({ value }) =>
    typeof value === 'string' && /^[1-9]\d*$/.test(value) ? Number(value) : value,
  )
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_PUBLIC_JOBS_PAGE)
  page?: number;
}
