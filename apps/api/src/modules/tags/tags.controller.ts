import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { ProjectMemberGuard } from '@/modules/projects/guards/project-member.guard';
import { TagsService } from './tags.service';
import { CreateTagDto } from './dto/create-tag.dto';

@Controller('projects/:projectId/tags')
@UseGuards(JwtAuthGuard, ProjectMemberGuard)
export class TagsController {
  constructor(private readonly tags: TagsService) {}

  @Post()
  create(@Param('projectId') projectId: string, @Body() dto: CreateTagDto) {
    return this.tags.create(projectId, dto);
  }

  @Get()
  findAll(@Param('projectId') projectId: string) {
    return this.tags.findAll(projectId);
  }
}
