import { IsUUID } from 'class-validator';

export class AttachFileDto {
  @IsUUID()
  file_id: string;
}
