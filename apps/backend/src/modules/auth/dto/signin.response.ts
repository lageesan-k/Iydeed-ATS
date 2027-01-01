export interface SigninResponse {
  email: string;
  accountType: string;
  message: string;
  token: string;
  expiresAt: Date;
}
