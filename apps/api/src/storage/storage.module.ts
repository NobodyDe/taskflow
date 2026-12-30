import { Global, Module } from '@nestjs/common';
import { S3CompatibleStorageService } from './s3-compatible-storage.service';
import { StorageService } from './storage.service';

@Global()
@Module({
  // Trocar de provedor é trocar esta linha.
  providers: [
    { provide: StorageService, useClass: S3CompatibleStorageService },
  ],
  exports: [StorageService],
})
export class StorageModule {}
