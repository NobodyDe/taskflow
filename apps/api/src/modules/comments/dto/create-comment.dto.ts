import type { CreateTaskCommentInput, RichTextDoc } from '@taskflow/contracts';
import { IsOptional, IsUUID } from 'class-validator';
import { IsRichTextDoc } from '@/modules/tasks/rich-text';

export class CreateCommentDto implements CreateTaskCommentInput {
  @IsRichTextDoc({ message: 'O comentário tem um formato inválido' })
  body_json: RichTextDoc;

  @IsOptional()
  @IsUUID()
  parent_comment_id?: string | null;
}
