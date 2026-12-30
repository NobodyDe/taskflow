import {
  IsIn,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { PROJECT_STATUSES, type ProjectStatus } from '@taskflow/contracts';
import { IsHexColor, IsIconName, OptionalNotNull } from './project-fields';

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
  @OptionalNotNull()
  @IsHexColor()
  color_hex?: string;
  @IsIconName()
  icon?: string | null;
  @IsOptional()
  @IsIn(PROJECT_STATUSES)
  status?: ProjectStatus;
  @IsOptional()
  @IsISO8601({ strict: true })
  due_at?: string;
}
