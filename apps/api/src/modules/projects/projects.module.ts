import { Module } from '@nestjs/common';
import { FilesModule } from '@/modules/files/files.module';
import { UserTagsModule } from '@/modules/user-tags/user-tags.module';
import { UsersModule } from '@/modules/users/users.module';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';
import { ProjectsRepository } from './projects.repository';

@Module({
  imports: [UsersModule, UserTagsModule, FilesModule],
  controllers: [ProjectsController],
  providers: [ProjectsService, ProjectsRepository],
  // Exporta o service para que ProjectMemberGuard funcione em outros módulos.
  exports: [ProjectsService],
})
export class ProjectsModule {}
