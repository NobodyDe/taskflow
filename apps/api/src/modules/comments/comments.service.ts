import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { richTextToText } from '@/modules/tasks/rich-text';
import { CommentsRepository } from './comments.repository';
import type { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class CommentsService {
  constructor(private readonly comments: CommentsRepository) {}

  async findAll(projectId: string, taskId: string) {
    await this.ensureTaskExists(projectId, taskId);
    return this.comments.findAll(taskId);
  }

  async create(
    projectId: string,
    taskId: string,
    userId: string,
    dto: CreateCommentDto,
  ) {
    if (!richTextToText(dto.body_json)) {
      throw new BadRequestException('Escreva algo antes de enviar.');
    }
    await this.ensureTaskExists(projectId, taskId);
    await this.ensureCanReply(taskId, dto.parent_comment_id);
    return this.comments.create(taskId, userId, dto);
  }

  private async ensureTaskExists(projectId: string, taskId: string) {
    if (!(await this.comments.taskExists(projectId, taskId))) {
      throw new NotFoundException('Tarefa não encontrada');
    }
  }

  // A conversa tem um só nível: não se responde a uma resposta.
  private async ensureCanReply(taskId: string, parentId?: string | null) {
    if (parentId && !(await this.comments.isThreadStart(taskId, parentId))) {
      throw new BadRequestException(
        'Só é possível responder a um comentário principal desta tarefa.',
      );
    }
  }
}
