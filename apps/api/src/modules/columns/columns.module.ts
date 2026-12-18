import { Module } from '@nestjs/common';
import { ColumnsService } from './columns.service';
import { ColumnsController } from './columns.controller';
import { ColumnsRepository } from './columns.repository';
import { ProjectsModule } from '../projects/projects.module';

@Module({
  imports: [ProjectsModule], // necessário para o ProjectMemberGuard
  controllers: [ColumnsController],
  providers: [ColumnsService, ColumnsRepository],
})
export class ColumnsModule {}
