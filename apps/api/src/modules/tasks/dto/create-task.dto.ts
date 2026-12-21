import { Transform } from 'class-transformer';
import {
  IsIn,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import {
  PRIORITIES,
  TASK_STATUSES,
  type Priority,
  type CreateTaskInput,
  type TaskStatus,
} from '@taskflow/contracts';

export class CreateTaskDto implements CreateTaskInput {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  title: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  @ValidateIf((_, value) => value !== undefined)
  @IsIn(TASK_STATUSES)
  status?: TaskStatus;

  @IsOptional()
  @IsIn(PRIORITIES)
  priority?: Priority | null;

  @IsOptional()
  @IsUUID()
  assigned_to?: string | null;

  @IsOptional()
  @Matches(/^(?!0000)\d{4}-\d{2}-\d{2}$/, {
    message: 'Use uma data no formato AAAA-MM-DD',
  })
  @IsISO8601({ strict: true })
  due_date?: string | null;
}
