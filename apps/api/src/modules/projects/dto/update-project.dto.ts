import {
  IsIn,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { PROJECT_STATUSES, type ProjectStatus } from '@taskflow/contracts';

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
  @MaxLength(2000)
  description?: string;
  @IsOptional()
  @IsString()
  @MaxLength(7)
  color_hex?: string;
  @IsOptional()
  @IsIn(PROJECT_STATUSES)
  status?: ProjectStatus;
  @IsOptional()
  @IsISO8601({ strict: true })
  due_at?: string;
}
