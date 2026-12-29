import { BadRequestException, Injectable } from '@nestjs/common';
import { richTextToText } from '@/modules/tasks/rich-text';
import type { CreateCommentDto } from './dto/create-comment.dto';
import { ProjectCommentsRepository } from './project-comments.repository';

@Injectable()
export class ProjectCommentsService {
  constructor(private readonly comments: ProjectCommentsRepository) {}

  findAll(projectId: string) {
    return this.comments.findAll(projectId);
  }

  async create(projectId: string, userId: string, dto: CreateCommentDto) {
    if (!richTextToText(dto.body_json)) {
      throw new BadRequestException('Escreva algo antes de enviar.');
    }
    await this.ensureCanReply(projectId, dto.parent_comment_id);
    return this.comments.create(projectId, userId, dto);
  }

  // A conversa tem um só nível: não se responde a uma resposta.
  private async ensureCanReply(projectId: string, parentId?: string | null) {
    if (parentId && !(await this.comments.isThreadStart(projectId, parentId))) {
      throw new BadRequestException(
        'Só é possível responder a um comentário principal deste projeto.',
      );
    }
  }
}
