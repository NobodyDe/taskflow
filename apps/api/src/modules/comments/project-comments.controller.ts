import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@/modules/auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { ProjectMemberGuard } from '@/modules/projects/guards/project-member.guard';
import type { AuthenticatedUser } from '@/modules/users/types/authenticateUser.interface';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ProjectCommentsService } from './project-comments.service';

@Controller('projects/:projectId/comments')
@UseGuards(JwtAuthGuard, ProjectMemberGuard)
export class ProjectCommentsController {
  constructor(private readonly comments: ProjectCommentsService) {}

  @Get()
  findAll(@Param('projectId') projectId: string) {
    return this.comments.findAll(projectId);
  }

  @Post()
  create(
    @Param('projectId') projectId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateCommentDto,
  ) {
    return this.comments.create(projectId, user.userId, dto);
  }
}
