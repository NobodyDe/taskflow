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
  PROJECT_STATUSES,
  type CreateProjectInput,
  type ProjectStatus,
  type RichTextDoc,
} from '@taskflow/contracts';
import { IsRichTextDoc } from '@/modules/tasks/rich-text';

const Trim = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  );

// Diferente de IsOptional, recusa null: essas colunas não aceitam nulo.
const OptionalNotNull = () => ValidateIf((_, value) => value !== undefined);

export class CreateProjectDto implements CreateProjectInput {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @Matches(/^#[0-9a-f]{6}$/i, { message: 'Use uma cor no formato #RRGGBB' })
  color_hex: string;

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
