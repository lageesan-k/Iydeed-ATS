import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsOptional,
  IsObject,
  IsString,
  IsUrl,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { APPLICATION_METHODS, MAX_OPTIONS, MAX_QUESTIONS, QUESTION_TYPES } from '../jobs.constants';
import type { ApplicationMethod, QuestionType } from '../jobs.constants';

export class SaveJobQuestionDto {
  @ValidateIf((_object, value) => value !== undefined && value !== null)
  @IsString()
  @MaxLength(300)
  text?: string;

  @IsOptional()
  @IsIn(QUESTION_TYPES)
  type?: QuestionType;

  @IsOptional()
  @IsBoolean()
  required?: boolean;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_OPTIONS)
  @IsString({ each: true })
  @MaxLength(100, { each: true })
  options?: string[];
}

export class SaveApplicationSettingsDto {
  @ValidateIf((_object, value) => value !== undefined)
  @IsIn(APPLICATION_METHODS)
  applicationMethod?: ApplicationMethod;

  @ValidateIf((_object, value) => value !== undefined && value !== null && value !== '')
  @IsString()
  @MaxLength(500)
  @IsUrl({ protocols: ['https'], require_protocol: true })
  externalApplicationUrl?: string | null;

  @ValidateIf((_object, value) => value !== undefined)
  @IsArray()
  @ArrayMaxSize(MAX_QUESTIONS)
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => SaveJobQuestionDto)
  questions?: SaveJobQuestionDto[];
}
