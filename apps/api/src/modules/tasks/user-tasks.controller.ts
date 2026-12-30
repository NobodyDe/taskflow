import { Controller, Get, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@/modules/auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import type { AuthenticatedUser } from '@/modules/users/types/authenticateUser.interface';
import { TasksService } from './tasks.service';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class UserTasksController {
  constructor(private readonly tasks: TasksService) {}

  @Get()
  findAllForUser(@CurrentUser() user: AuthenticatedUser) {
    return this.tasks.findAllForUser(user.userId);
  }
}
