import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Min,
} from 'class-validator';
import { EMPLOYMENT_TYPES, JOB_CATEGORIES, WORK_MODES } from '../jobs.constants';
import type { EmploymentType, JobCategory, WorkMode } from '../jobs.constants';

export class SaveJobDetailsDto {
  @IsString()
  @Matches(/\S/, { message: 'Title is required' })
  title!: string;

  @IsIn(JOB_CATEGORIES)
  category!: JobCategory;

  @IsString()
  @Matches(/\S/, { message: 'Location is required' })
  location!: string;

  @IsIn(WORK_MODES)
  workMode!: WorkMode;

  @IsIn(EMPLOYMENT_TYPES)
  employmentType!: EmploymentType;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  numberOfVacancies!: number;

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

  @IsBoolean()
  showSalaryToJobSeekers!: boolean;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsOptional()
  @IsString()
  responsibilities?: string;

  @IsOptional()
  @IsString()
  requiredQualifications?: string;

  @IsOptional()
  @IsString()
  requiredSkills?: string;

  @IsOptional()
  @IsString()
  requiredExperience?: string;

  @IsDateString({ strict: true, strictSeparator: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Application deadline must be a date in YYYY-MM-DD format',
  })
  applicationDeadline!: string;
}
