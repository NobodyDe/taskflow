import { Module } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';
import { ProjectsRepository } from './projects.repository';

@Module({
  controllers: [ProjectsController],
  providers: [ProjectsService, ProjectsRepository],
  // Exporta o service para que ProjectMemberGuard funcione em outros módulos.
  exports: [ProjectsService],
})
export class ProjectsModule {}
