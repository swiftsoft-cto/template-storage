import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { envValidation } from './common/config/env.validation';
import { APP_GUARD } from '@nestjs/core';
import { ApiKeyGuard } from './common/guards/api-key.guard';
import { FilesModule } from './files/files.module';
import { PrismaModule } from './prisma/prisma.module';
import { StorageModule } from './storage/storage.module';
import { ConfigService } from '@nestjs/config';
import { Controller, Get } from '@nestjs/common';

@Controller()
class HealthController {
  constructor(private cfg: ConfigService) {}
  @Get('health')
  health() {
    if (this.cfg.get('HEALTH_PUBLIC') !== true && this.cfg.get('HEALTH_PUBLIC') !== 'true') {
      // se não público, a ApiKeyGuard barrará; aqui só devolvemos ok
    }
    return { ok: true, ts: new Date().toISOString() };
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: envValidation,
    }),
    PrismaModule,
    StorageModule,
    FilesModule,
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ApiKeyGuard, // exige x-api-key para tudo, exceto /health quando HEALTH_PUBLIC=true
    },
  ],
})
export class AppModule {}
