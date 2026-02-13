import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { STORAGE_DRIVER_TOKEN } from '../common/tokens';
import { LocalStorageDriver } from './drivers/local.driver';
import { S3StorageDriver } from './drivers/s3.driver';
import { StorageService } from './storage.service';

@Module({
  providers: [
    {
      provide: STORAGE_DRIVER_TOKEN,
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => {
        const driver = (cfg.get<string>('STORAGE_DRIVER') || 'local').toLowerCase();
        if (driver === 's3') {
          const region = cfg.get<string>('S3_REGION');
          const bucket = cfg.get<string>('S3_BUCKET');
          if (!region || !bucket) {
            throw new Error('S3_REGION e S3_BUCKET são obrigatórios quando STORAGE_DRIVER=s3');
          }
          return new S3StorageDriver({
            region,
            bucket,
            endpoint: cfg.get<string>('S3_ENDPOINT') || undefined,
            forcePathStyle: cfg.get('S3_FORCE_PATH_STYLE') === 'true' || cfg.get('S3_FORCE_PATH_STYLE') === true,
          });
        }
        const root = cfg.get<string>('STORAGE_LOCAL_ROOT') || './uploads';
        return new LocalStorageDriver(root);
      },
    },
    StorageService,
  ],
  exports: [StorageService, STORAGE_DRIVER_TOKEN],
})
export class StorageModule {}
