import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CurrentUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { AttachFileDto } from '@/modules/files/dto/attach-file.dto';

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
  findProfile(@CurrentUser() user: CurrentUserDto) {
    return this.usersService.findProfile(user.userId);
  }

  @Put('me/avatar')
  @UseGuards(JwtAuthGuard)
  setAvatar(@CurrentUser() user: CurrentUserDto, @Body() dto: AttachFileDto) {
    return this.usersService.setAvatar(user.userId, dto.file_id);
  }

  @Delete('me/avatar')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  removeAvatar(@CurrentUser() user: CurrentUserDto) {
    return this.usersService.removeAvatar(user.userId);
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
