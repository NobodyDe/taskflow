import { Module } from '@nestjs/common';
import { CardsService } from './cards.service';
import { CardsController } from './cards.controller';
import { CardsRepository } from './cards.repository';
import { ProjectsModule } from '../projects/projects.module';

@Module({
  imports: [ProjectsModule], // necessário para o ProjectMemberGuard
  controllers: [CardsController],
  providers: [CardsService, CardsRepository],
})
export class CardsModule {}
