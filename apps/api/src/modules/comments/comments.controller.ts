import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '@/modules/auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { ProjectMemberGuard } from '@/modules/projects/guards/project-member.guard';
import type { AuthenticatedUser } from '@/modules/users/types/authenticateUser.interface';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@Controller('projects/:projectId/tasks/:taskId/comments')
@UseGuards(JwtAuthGuard, ProjectMemberGuard)
export class CommentsController {
  constructor(private readonly comments: CommentsService) {}

  @Get()
  findAll(
    @Param('projectId') projectId: string,
    @Param('taskId', ParseUUIDPipe) taskId: string,
  ) {
    return this.comments.findAll(projectId, taskId);
  }

  @Post()
  create(
    @Param('projectId') projectId: string,
    @Param('taskId', ParseUUIDPipe) taskId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateCommentDto,
  ) {
    return this.comments.create(projectId, taskId, user.userId, dto);
  }
}
