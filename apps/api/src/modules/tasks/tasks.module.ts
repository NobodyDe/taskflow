import { Module } from '@nestjs/common';
import { ProjectsModule } from '@/modules/projects/projects.module';
import { TasksController } from './tasks.controller';
import { TasksRepository } from './tasks.repository';
import { TasksService } from './tasks.service';
import { UserTasksController } from './user-tasks.controller';

@Module({
  imports: [ProjectsModule],
  controllers: [TasksController, UserTasksController],
  providers: [TasksRepository, TasksService],
})
export class TasksModule {}
