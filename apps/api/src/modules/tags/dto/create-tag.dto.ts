import type { CreateTagInput } from '@taskflow/contracts';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class CreateTagDto implements CreateTagInput {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name: string;

  @Matches(/^#[0-9a-f]{6}$/i)
  color_hex: string;
}
