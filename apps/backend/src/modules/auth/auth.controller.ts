
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';

import { SignupDto } from './dto/signup.dto';
import { SignupResponse } from './dto/signup.response';
import { SigninDto } from './dto/signin.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { ResendCodeDto } from './dto/resend-code.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

import { AuthService } from './services/auth.service';
import { SessionService } from './services/session.service';
import { PasswordResetService } from './services/password-reset.service';
import { AuthGuard } from './guards/auth.guard';

const SESSION_COOKIE_NAME = 'iydeed_session';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    accountType: string;
  };
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly sessionService: SessionService,
    private readonly passwordResetService: PasswordResetService,
  ) {}

  // User registration - US-027
  @Post('signup')
  signup(@Body() dto: SignupDto): Promise<SignupResponse> {
    return this.authService.signup(dto);
  }

  // Email verification - US-028
  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  verifyEmail(@Body() dto: VerifyEmailDto) {
    return this.authService.verifyEmail(dto.email, dto.code);
  }

  // Resend verification code - US-028
  @Post('resend-code')
  @HttpCode(HttpStatus.OK)
  resendCode(@Body() dto: ResendCodeDto) {
    return this.authService.resendCode(dto.email);
  }

  // User sign in - US-029
  @Post('signin')
  @HttpCode(HttpStatus.OK)
  async signin(
    @Body() dto: SigninDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.signin(dto);

    response.cookie(SESSION_COOKIE_NAME, result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: result.expiresAt,
    });

    return {
      email: result.email,
      accountType: result.accountType,
      message: result.message,
    };
  }

  // Forgot password - US-030
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.passwordResetService.requestReset(dto.email);
  }

  // Reset password - US-030
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(
    @Body() dto: ResetPasswordDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.passwordResetService.resetPassword(
      dto.email,
      dto.code,
      dto.newPassword,
      dto.newPasswordConfirmation,
    );

    response.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return result;
  }

  // Change password - US-031
  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async changePassword(
    @Req() request: AuthenticatedRequest,
    @Body() dto: ChangePasswordDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.changePassword(
      request.user!.id,
      dto.currentPassword,
      dto.newPassword,
      dto.newPasswordConfirmation,
    );

    response.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return result;
  }

  // Sign out - US-031
  @Post('signout')
  @HttpCode(HttpStatus.OK)
  async signout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const cookieHeader = request.headers.cookie;

    const cookie = cookieHeader
      ?.split(';')
      .map((item) => item.trim())
      .find((item) => item.startsWith(`${SESSION_COOKIE_NAME}=`));

    if (cookie) {
      const token = decodeURIComponent(
        cookie.slice(SESSION_COOKIE_NAME.length + 1),
      );

      await this.sessionService.deleteSession(token);
    }

    response.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return {
      message: 'Sign out successful',
    };
  }

  // Get current authenticated user
  @Get('me')
  @UseGuards(AuthGuard)
  getCurrentUser(@Req() request: AuthenticatedRequest) {
    return {
      user: request.user,
    };
  }
}
