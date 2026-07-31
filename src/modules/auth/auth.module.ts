import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { AuthControlle } from './auth.controller';
import { AuthService } from './auth.service';
import { EmailService } from 'src/common/service';
import { Hash } from 'src/common/security';
import { defaultLanguage } from 'src/common/middleware';
import { ShardAuthModules } from 'src/common/modules';

@Module({
  controllers: [AuthControlle],
  providers: [AuthService, Hash, EmailService],
  exports: [],
  imports: [],
})
export class AuthModel {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(defaultLanguage)
      .forRoutes({ path: 'auth/*', method: RequestMethod.ALL });
  }
}
