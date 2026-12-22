import { Module } from '@nestjs/common';
import { ProjectsModule } from '@/modules/projects/projects.module';
import { TagsController } from './tags.controller';
import { TagsRepository } from './tags.repository';
import { TagsService } from './tags.service';

@Module({
  imports: [ProjectsModule],
  controllers: [TagsController],
  providers: [TagsRepository, TagsService],
})
export class TagsModule {}
