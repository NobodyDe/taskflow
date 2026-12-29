import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CurrentUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { CurrentUser } from '@/modules/auth/decorators/current-user.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(@Body() CurrentUser: CurrentUserDto) {
    return this.usersService.create(CurrentUser);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll() {
    return this.usersService.findAll();
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async findById(@CurrentUser() user: CurrentUserDto) {
    return await this.usersService.findById(user.userId);
  }

  @Patch(':id')
  update(@Param('id') _id: string, @Body() _updateUserDto: UpdateUserDto) {
    return this.usersService.update();
  }

  @Delete(':id')
  remove(@Param('id') _id: string) {
    return this.usersService.remove();
  }
}
