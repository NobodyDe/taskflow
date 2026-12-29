import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  UseGuards,
  Patch,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { CurrentUserDto } from '@/modules/users/dto/create-user.dto';
import { CurrentUser } from '@/modules/auth/decorators/current-user.decorator';
import { ProjectMemberGuard } from './guards/project-member.guard';
import { UpdateProjectDto } from './dto/update-project.dto';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @CurrentUser() user: CurrentUserDto,
    @Body() createProjectDto: CreateProjectDto,
  ) {
    return this.projectsService.create(user.userId, createProjectDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(@CurrentUser() user: CurrentUserDto) {
    return this.projectsService.findAllByUser(user.userId);
  }

  @Get(':projectId/members')
  @UseGuards(JwtAuthGuard, ProjectMemberGuard)
  findMembers(@Param('projectId') projectId: string) {
    return this.projectsService.findMembers(projectId);
  }

  @Get(':projectId/activity')
  @UseGuards(JwtAuthGuard, ProjectMemberGuard)
  findRecentActivity(
    @Param('projectId') projectId: string,
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = limit ? Number(limit) : undefined;
    return this.projectsService.findRecentActivity(projectId, parsedLimit);
  }

  @Patch()
  @UseGuards(JwtAuthGuard, ProjectMemberGuard)
  update(@Body() updateProjectDto: UpdateProjectDto) {
    return this.projectsService.update(
      updateProjectDto.projectId,
      updateProjectDto,
    );
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.projectsService.remove(+id);
  }
}
