import type { JobQuestion } from '../../../generated/prisma/client';

export class JobQuestionResponse {
  id!: string;
  position!: number;
  text!: string;
  type!: JobQuestion['type'];
  required!: boolean;
  options!: string[];

  static fromQuestion(question: JobQuestion): JobQuestionResponse {
    return {
      id: question.id,
      position: question.position,
      text: question.text,
      type: question.type,
      required: question.required,
      options: question.options,
    };
  }
}
