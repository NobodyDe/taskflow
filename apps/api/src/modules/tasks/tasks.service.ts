import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { RichTextDoc } from '@taskflow/contracts';
import type { AppDatabase } from '@/db/drizzle.provider';
import { ProjectsService } from '@/modules/projects/projects.service';
import type { CreateTaskDto } from './dto/create-task.dto';
import type { UpdateTaskDto } from './dto/update-task.dto';
import { richTextToText } from './rich-text';
import { TasksRepository } from './tasks.repository';

function bodyFields(doc?: RichTextDoc | null) {
  if (doc === undefined) return {};
  return { description_json: doc, description: doc && richTextToText(doc) };
}

@Injectable()
export class TasksService {
  constructor(
    private readonly tasks: TasksRepository,
    private readonly projects: ProjectsService,
  ) {}

  findAll(projectId: string) {
    return this.tasks.findAll(projectId);
  }

  findAllForUser(userId: string) {
    return this.tasks.findAllForUser(userId);
  }

  async findOne(projectId: string, id: string) {
    const task = await this.tasks.findOne(projectId, id);
    if (!task) throw new NotFoundException('Tarefa não encontrada');
    return task;
  }

  private async validateAssignee(
    tx: AppDatabase,
    projectId: string,
    userId?: string | null,
  ) {
    if (userId && !(await this.tasks.isMember(tx, projectId, userId))) {
      throw new BadRequestException('O responsável deve ser membro do projeto');
    }
  }

  private async saveTags(
    tx: AppDatabase,
    projectId: string,
    taskId: string,
    ids?: string[],
  ) {
    if (ids === undefined) return;
    if (!(await this.tasks.replaceTags(tx, projectId, taskId, ids))) {
      throw new BadRequestException('Selecione apenas tags deste projeto.');
    }
  }

  async create(projectId: string, userId: string, dto: CreateTaskDto) {
    const task = await this.tasks.write(projectId, async (tx) => {
      await this.validateAssignee(tx, projectId, dto.assigned_to);
      const { tag_ids, ...fields } = dto;
      const created = await this.tasks.create(tx, projectId, userId, {
        ...fields,
        ...bodyFields(fields.description_json),
      });
      if (tag_ids?.length)
        await this.saveTags(tx, projectId, created.id, tag_ids);
      return created;
    });
    await this.projects.invalidateMembersCache(projectId);
    return task;
  }

  async update(projectId: string, id: string, dto: UpdateTaskDto) {
    if (Object.values(dto).every((value) => value === undefined)) {
      throw new BadRequestException('Nenhum campo para atualizar');
    }
    const { task, progressChanged } = await this.tasks.write(
      projectId,
      async (tx) => {
        const previous = await this.tasks.currentStatus(tx, projectId, id);
        if (!previous) throw new NotFoundException('Tarefa não encontrada');
        await this.validateAssignee(tx, projectId, dto.assigned_to);
        if (dto.status === 'done' && previous !== 'done') {
          const blockers = await this.tasks.openBlockers(tx, projectId, id);
          if (blockers.length) {
            throw new ConflictException({
              message: 'Existem tarefas bloqueadoras em aberto',
              blockers,
            });
          }
        }
        const { tag_ids, ...fields } = dto;
        const task = await this.tasks.update(tx, projectId, id, previous, {
          ...fields,
          ...bodyFields(fields.description_json),
        });
        await this.saveTags(tx, projectId, id, tag_ids);
        return {
          task,
          progressChanged: (previous === 'done') !== (task.status === 'done'),
        };
      },
    );
    if (progressChanged) await this.projects.invalidateMembersCache(projectId);
    return task;
  }

  async remove(projectId: string, id: string, confirmSubtasks: boolean) {
    await this.tasks.write(projectId, async (tx) => {
      if (!(await this.tasks.currentStatus(tx, projectId, id))) {
        throw new NotFoundException('Tarefa não encontrada');
      }
      if (
        !confirmSubtasks &&
        (await this.tasks.hasSubtasks(tx, projectId, id))
      ) {
        throw new ConflictException({
          code: 'SUBTASKS_CONFIRMATION_REQUIRED',
          message: 'Confirme a exclusão da tarefa e de suas subtarefas',
        });
      }
      await this.tasks.remove(tx, projectId, id);
    });
    await this.projects.invalidateMembersCache(projectId);
  }
}
