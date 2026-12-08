import { Body, Controller, NotImplementedException, Post } from '@nestjs/common';
import { JobseekerSignupDto } from './dto/jobseeker-signup.dto';

@Controller('auth/jobseeker')
export class JobseekerAuthController {
  @Post('signup')
  signup(@Body() _body: JobseekerSignupDto): never {
    throw new NotImplementedException();
  }
}
