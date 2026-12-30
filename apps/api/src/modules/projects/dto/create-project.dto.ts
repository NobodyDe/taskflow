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
} from 'class-validator';
import {
  PROJECT_STATUSES,
  type CreateProjectInput,
  type ProjectStatus,
  type RichTextDoc,
} from '@taskflow/contracts';
import { IsRichTextDoc } from '@/modules/tasks/rich-text';
import { IsHexColor, IsIconName, OptionalNotNull } from './project-fields';

const Trim = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  );

export class CreateProjectDto implements CreateProjectInput {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @IsHexColor()
  color_hex: string;

  @IsIconName()
  icon?: string | null;

  @Trim()
  @OptionalNotNull()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @OptionalNotNull()
  @IsIn(PROJECT_STATUSES)
  status?: ProjectStatus;

  // A ISO 8601 aceita datas parciais, como 2027-01, que o Postgres recusa.
  @OptionalNotNull()
  @Matches(/^(?!0000)\d{4}-\d{2}-\d{2}(T|$)/, {
    message: 'O prazo precisa ter ano, mês e dia',
  })
  @IsISO8601({ strict: true })
  due_at?: string;

  @IsOptional()
  @IsUUID()
  lead_id?: string | null;

  @OptionalNotNull()
  @IsArray()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  member_ids?: string[];

  @OptionalNotNull()
  @IsArray()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  tag_ids?: string[];

  @IsOptional()
  @IsRichTextDoc()
  body_json?: RichTextDoc | null;
}
