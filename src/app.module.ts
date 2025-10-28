import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CacheService } from './services/cache.service';
import { FitbitAuthService } from './services/fitbit-auth.service';
import { FitbitApiService } from './services/fitbit-api.service';
import { WebhookService } from './services/webhook.service';
import { AuthController } from './controllers/auth.controller';
import { FitbitController } from './controllers/fitbit.controller';
import { WebhookController } from './controllers/webhook.controller';
import { DashboardController } from './controllers/dashboard.controller';
import fitbitConfig from './config/fitbit.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [fitbitConfig],
    }),
  ],
  controllers: [
    AuthController,
    FitbitController,
    WebhookController,
    DashboardController,
  ],
  providers: [
    CacheService,
    FitbitAuthService,
    FitbitApiService,
    WebhookService,
  ],
})
export class AppModule {}
