import { Transform } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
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
  type RichTextDoc,
  type TaskStatus,
} from '@taskflow/contracts';
import { IsRichTextDoc } from '../rich-text';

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

  @IsOptional()
  @IsRichTextDoc()
  description_json?: RichTextDoc | null;

  @ValidateIf((_, value) => value !== undefined)
  @IsIn(TASK_STATUSES)
  status?: TaskStatus;

  @IsOptional()
  @IsIn(PRIORITIES)
  priority?: Priority | null;

  @IsOptional()
  @IsUUID()
  assigned_to?: string | null;

  @ValidateIf((_, value) => value !== undefined)
  @IsArray()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  tag_ids?: string[];

  @IsOptional()
  @Matches(/^(?!0000)\d{4}-\d{2}-\d{2}$/, {
    message: 'Use uma data no formato AAAA-MM-DD',
  })
  @IsISO8601({ strict: true })
  due_date?: string | null;
}
