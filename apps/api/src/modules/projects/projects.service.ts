import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectsRepository } from './projects.repository';
import { CacheService } from '@/redis/cache.service';

// Projetos mudam pouco; o TTL é só rede de segurança — a invalidação é quem garante dado fresco.
const USER_PROJECTS_TTL_SECONDS = 10 * 60;
const userProjectsKey = (userId: string) => `projects:user:${userId}`;

@Injectable()
export class ProjectsService {
  constructor(
    private readonly projectsRepository: ProjectsRepository,
    private readonly cache: CacheService,
  ) {}

  create(_createProjectDto: CreateProjectDto) {
    return 'This action adds a new project';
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
}
