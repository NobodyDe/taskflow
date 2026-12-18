import {
  IsIn,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { projectStatusEnum } from '@/db/schema';

type ProjectStatus = (typeof projectStatusEnum.enumValues)[number];

export class UpdateProjectDto {
  @IsNotEmpty()
  @IsString()
  projectId: string;
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;
  @IsOptional()
  @IsString()
  @MaxLength(120)
  description?: string;
  @IsOptional()
  @IsString()
  @MaxLength(7)
  color_hex?: string;
  @IsOptional()
  @IsIn(projectStatusEnum.enumValues)
  status?: ProjectStatus;
  @IsOptional()
  @IsISO8601({ strict: true })
  due_at?: string;
}
