import { applyDecorators } from '@nestjs/common';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import { EMPLOYMENT_TYPES, EXPERIENCE_LEVELS, JOB_CATEGORIES, WORK_MODES } from '../jobs.constants';
import type { EmploymentType, ExperienceLevel, JobCategory, WorkMode } from '../jobs.constants';

// One list card on the form (Responsibilities, Requirements, ...): up to 30 short items.
const ListField = () =>
  applyDecorators(
    IsOptional(),
    IsArray(),
    ArrayMaxSize(30),
    IsString({ each: true }),
    MaxLength(300, { each: true }),
  );

// A draft may be saved half-filled, so every field is optional here.
// A value that is sent must still be valid. Publish checks that the job is complete.
export class SaveJobDetailsDto {
  @IsOptional()
  @IsString()
  @MaxLength(150)
  title?: string;

  @IsOptional()
  @IsIn(JOB_CATEGORIES)
  category?: JobCategory | null;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  location?: string;

  @IsOptional()
  @IsIn(WORK_MODES)
  workMode?: WorkMode | null;

  @IsOptional()
  @IsIn(EMPLOYMENT_TYPES)
  employmentType?: EmploymentType | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  numberOfVacancies?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  salaryMinimum?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  salaryMaximum?: number | null;

  @IsOptional()
  @IsBoolean()
  showSalaryToJobSeekers?: boolean;

  @IsOptional()
  @IsIn(EXPERIENCE_LEVELS)
  requiredExperience?: ExperienceLevel | null;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @ListField()
  responsibilities?: string[];

  @ListField()
  requirements?: string[];

  @ListField()
  preferredQualifications?: string[];

  @ListField()
  benefits?: string[];

  @IsOptional()
  @IsDateString({ strict: true, strictSeparator: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Application deadline must be a date in YYYY-MM-DD format',
  })
  applicationDeadline?: string | null;
}
