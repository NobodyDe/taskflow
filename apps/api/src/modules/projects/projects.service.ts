import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { RichTextDoc } from '@taskflow/contracts';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectsRepository } from './projects.repository';
import { FilesService } from '@/modules/files/files.service';
import { richTextToText } from '@/modules/tasks/rich-text';
import { UserTagsService } from '@/modules/user-tags/user-tags.service';
import { UsersService } from '@/modules/users/users.service';
import { CacheService } from '@/redis/cache.service';
import { publicFileUrl } from '@/storage/public-file-url';

// Projetos mudam pouco; o TTL é só rede de segurança — a invalidação é quem garante dado fresco.
const USER_PROJECTS_TTL_SECONDS = 10 * 60;
// A versão muda junto com o formato da lista, para nunca ler um formato antigo do cache.
const userProjectsKey = (userId: string) => `projects:v4:user:${userId}`;

@Injectable()
export class ProjectsService {
  constructor(
    private readonly projectsRepository: ProjectsRepository,
    private readonly cache: CacheService,
    private readonly users: UsersService,
    private readonly userTags: UserTagsService,
    private readonly files: FilesService,
  ) {}

  async create(ownerId: string, dto: CreateProjectDto) {
    const memberIds = this.initialMemberIds(ownerId, dto);
    const tagIds = dto.tag_ids ?? [];
    await this.ensureUsersExist(memberIds);
    await this.ensureOwnsTags(ownerId, tagIds);

    const project = await this.projectsRepository.create({
      ...dto,
      description: dto.description ?? '',
      owner_id: ownerId,
      member_ids: memberIds,
      tag_ids: tagIds,
      body_json: this.bodyWithText(dto.body_json),
    });

    await this.cache.invalidate(...memberIds.map(userProjectsKey));
    return project;
  }

  findAllByUser(userId: string) {
    return this.cache.getOrSet(
      userProjectsKey(userId),
      USER_PROJECTS_TTL_SECONDS,
      () => this.projectsRepository.findAllByUser(userId),
    );
  }

  findMembers(projectId: string) {
    return this.projectsRepository.findMembers(projectId);
  }

  findRecentActivity(projectId: string, limit?: number) {
    const safeLimit =
      typeof limit === 'number' && Number.isFinite(limit)
        ? Math.min(Math.max(Math.trunc(limit), 1), 50)
        : 10;
    return this.projectsRepository.findRecentActivity(projectId, safeLimit);
  }

  async update(projectId: string, dto: UpdateProjectDto) {
    const { projectId: _id, ...updateData } = dto;

    if (Object.keys(updateData).length === 0) {
      throw new BadRequestException('Nenhum campo para atualizar');
    }

    const updatedProject = await this.projectsRepository.update(
      projectId,
      updateData,
    );

    if (!updatedProject) {
      throw new NotFoundException('Projeto não encontrado');
    }

    await this.invalidateMembersCache(projectId);
    return updatedProject;
  }

  /** A foto anterior só é apagada depois que a nova já está valendo. */
  async setImage(projectId: string, userId: string, fileId: string) {
    const file = await this.files.publishImage(userId, fileId, 'projects');
    await this.replaceImage(projectId, file.id);
    return { image_url: publicFileUrl(file.object_key) };
  }

  removeImage(projectId: string): Promise<void> {
    return this.replaceImage(projectId, null);
  }

  /**
   * O projeto aparece na lista de cada membro, então todas essas listas ficaram velhas.
   * Público porque mudanças em tarefas alteram a contagem de tarefas da lista.
   */
  async invalidateMembersCache(projectId: string) {
    const memberIds = await this.projectsRepository.findMemberIds(projectId);
    await this.cache.invalidate(...memberIds.map(userProjectsKey));
  }

  /** O usuário tem acesso se for dono ou membro do projeto. */
  async hasAccess(projectId: string, userId: string): Promise<boolean> {
    if (await this.projectsRepository.isOwner(projectId, userId)) return true;
    return this.projectsRepository.isMember(projectId, userId);
  }

  remove(id: number) {
    return `This action removes a #${id} project`;
  }

  private async replaceImage(projectId: string, fileId: string | null) {
    const previousId = await this.projectsRepository.setImage(
      projectId,
      fileId,
    );
    await this.invalidateMembersCache(projectId);
    if (previousId) await this.files.remove(previousId);
  }

  /** Quem não é membro não vê o projeto, então dono e líder sempre entram. */
  private initialMemberIds(ownerId: string, dto: CreateProjectDto): string[] {
    const ids = [ownerId, dto.lead_id, ...(dto.member_ids ?? [])];
    return [...new Set(ids.filter((id): id is string => !!id))];
  }

  private async ensureUsersExist(ids: string[]) {
    if (!(await this.users.allExist(ids))) {
      throw new BadRequestException('Líder ou membro não encontrado.');
    }
  }

  private async ensureOwnsTags(ownerId: string, ids: string[]) {
    if (!(await this.userTags.ownsAll(ownerId, ids))) {
      throw new BadRequestException('Tag não encontrada na sua lista.');
    }
  }

  /** Um corpo sem texto não vira comentário, como na rota de comentários. */
  private bodyWithText(body?: RichTextDoc | null): RichTextDoc | null {
    return body && richTextToText(body) ? body : null;
  }
}
