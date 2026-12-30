import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  type CreateUploadInput,
  IMAGE_MIME_TYPES,
  type ImageMimeType,
  MAX_IMAGE_BYTES,
} from '@taskflow/contracts';

export class CreateUploadDto implements CreateUploadInput {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  original_name: string;

  @IsIn(IMAGE_MIME_TYPES, { message: 'Formato de imagem não aceito' })
  mime_type: ImageMimeType;

  @IsInt()
  @Min(1)
  @Max(MAX_IMAGE_BYTES, { message: 'A imagem deve ter até 5 MB' })
  size_bytes: number;
}
