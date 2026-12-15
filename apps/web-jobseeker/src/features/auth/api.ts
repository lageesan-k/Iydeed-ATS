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
