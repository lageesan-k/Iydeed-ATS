import { apiRequest } from '@/lib/api-client';

export type SignupRequest = {
  email: string;
  password: string;
  confirmPassword: string;
};

export type SignupResponse = {
  email: string;
  status: 'NOT_VERIFIED';
};

export function signup(data: SignupRequest): Promise<SignupResponse> {
  return apiRequest<SignupResponse>('/v1/auth/signup', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export type VerifyEmailResponse = {
  email: string;
  status: 'VERIFIED';
};

export function verifyEmail(email: string, code: string): Promise<VerifyEmailResponse> {
  return apiRequest<VerifyEmailResponse>('/v1/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify({ email, code }),
  });
}

export function resendCode(email: string): Promise<unknown> {
  return apiRequest<unknown>('/v1/auth/resend-code', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}
