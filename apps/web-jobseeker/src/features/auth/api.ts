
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

export type SigninRequest = {
  email: string;
  password: string;
  website: 'JOB_SEEKER';
};

export type SigninResponse = {
  email: string;
  accountType: string;
  message: string;
};

export function signin(data: SigninRequest): Promise<SigninResponse> {
  return apiRequest<SigninResponse>('/v1/auth/signin', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export type ForgotPasswordRequest = {
  email: string;
};

export type ForgotPasswordResponse = {
  message: string;
};

export function forgotPassword(
  data: ForgotPasswordRequest,
): Promise<ForgotPasswordResponse> {
  return apiRequest<ForgotPasswordResponse>('/v1/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export type ResetPasswordRequest = {
  email: string;
  code: string;
  newPassword: string;
  newPasswordConfirmation: string;
};

export type ResetPasswordResponse = {
  message: string;
};

export function resetPassword(
  data: ResetPasswordRequest,
): Promise<ResetPasswordResponse> {
  return apiRequest<ResetPasswordResponse>('/v1/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}
