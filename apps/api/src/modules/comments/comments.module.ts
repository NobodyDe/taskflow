import { Module } from '@nestjs/common';
import { ProjectsModule } from '@/modules/projects/projects.module';
import { CommentsController } from './comments.controller';
import { CommentsRepository } from './comments.repository';
import { CommentsService } from './comments.service';
import { ProjectCommentsController } from './project-comments.controller';
import { ProjectCommentsRepository } from './project-comments.repository';
import { ProjectCommentsService } from './project-comments.service';

@Module({
  imports: [ProjectsModule],
  controllers: [CommentsController, ProjectCommentsController],
  providers: [
    CommentsRepository,
    CommentsService,
    ProjectCommentsRepository,
    ProjectCommentsService,
  ],
})
export class CommentsModule {}
