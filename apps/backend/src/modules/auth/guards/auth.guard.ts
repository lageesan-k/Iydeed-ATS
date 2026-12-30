
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response } from 'express';

import { SessionService } from '../services/session.service';

const SESSION_COOKIE_NAME = 'iydeed_session';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    accountType: string;
  };
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly sessionService: SessionService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const httpContext = context.switchToHttp();

    const request = httpContext.getRequest<AuthenticatedRequest>();
    const response = httpContext.getResponse<Response>();

    const token = this.getCookie(
      request.headers.cookie,
      SESSION_COOKIE_NAME,
    );

    if (!token) {
      throw new UnauthorizedException('Please sign in to continue');
    }

    const session = await this.sessionService.validateSession(token);

    if (!session) {
      throw new UnauthorizedException('Your session is invalid or expired');
    }

    request.user = {
      id: session.user.id,
      email: session.user.email,
      accountType: session.user.accountType,
    };

    // Refresh browser cookie expiry to match the sliding session expiry.
    response.cookie(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: session.expiresAt,
    });

    return true;
  }

  private getCookie(
    cookieHeader: string | undefined,
    name: string,
  ): string | null {
    if (!cookieHeader) {
      return null;
    }

    const cookie = cookieHeader
      .split(';')
      .map((item) => item.trim())
      .find((item) => item.startsWith(`${name}=`));

    if (!cookie) {
      return null;
    }

    try {
      return decodeURIComponent(cookie.slice(name.length + 1));
    } catch {
      return null;
    }
  }
}
