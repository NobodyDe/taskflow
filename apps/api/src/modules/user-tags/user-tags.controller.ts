import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@/modules/auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { CreateTagDto } from '@/modules/tags/dto/create-tag.dto';
import type { AuthenticatedUser } from '@/modules/users/types/authenticateUser.interface';
import { UserTagsService } from './user-tags.service';

@Controller('users/me/tags')
@UseGuards(JwtAuthGuard)
export class UserTagsController {
  constructor(private readonly tags: UserTagsService) {}

  @Get()
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.tags.findAll(user.userId);
  }

  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateTagDto) {
    return this.tags.create(user.userId, dto);
  }
}
