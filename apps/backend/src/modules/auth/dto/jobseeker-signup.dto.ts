import { Allow } from 'class-validator';

export class JobseekerSignupDto {
  @Allow()
  fullName!: string;

  @Allow()
  email!: string;

  @Allow()
  password!: string;

  @Allow()
  confirmPassword!: string;

  @Allow()
  termsAccepted!: boolean;
}
