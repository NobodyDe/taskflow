import { Module } from '@nestjs/common';
import { UserTagsController } from './user-tags.controller';
import { UserTagsRepository } from './user-tags.repository';
import { UserTagsService } from './user-tags.service';

@Module({
  controllers: [UserTagsController],
  providers: [UserTagsRepository, UserTagsService],
  exports: [UserTagsService],
})
export class UserTagsModule {}
