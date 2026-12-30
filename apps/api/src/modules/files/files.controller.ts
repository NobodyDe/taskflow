import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@/modules/auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { CurrentUserDto } from '@/modules/users/dto/create-user.dto';
import { CreateUploadDto } from './dto/create-upload.dto';
import { FilesService } from './files.service';

@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post('uploads')
  @UseGuards(JwtAuthGuard)
  createUpload(
    @CurrentUser() user: CurrentUserDto,
    @Body() dto: CreateUploadDto,
  ) {
    return this.filesService.createUpload(user.userId, dto);
  }
}
