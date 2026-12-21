import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { isUUID } from 'class-validator';
import { ProjectsService } from '../projects.service';
import { AuthenticatedUser } from '../../users/types/authenticateUser.interface';

type ProjectIdSource = { projectId?: string } | undefined;

interface ProjectScopedRequest {
  user?: AuthenticatedUser;
  body?: ProjectIdSource;
  params?: ProjectIdSource;
}

@Injectable()
export class ProjectMemberGuard implements CanActivate {
  constructor(private readonly projectsService: ProjectsService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<ProjectScopedRequest>();
    const userId = request.user?.userId;
    const projectId = request.params?.projectId ?? request.body?.projectId;

    if (!userId) throw new ForbiddenException('Usuário não identificado');
    if (!projectId || !isUUID(projectId)) {
      throw new BadRequestException('Identificador de projeto inválido');
    }

    if (await this.projectsService.hasAccess(projectId, userId)) return true;

    throw new ForbiddenException(
      'Você não tem permissão para acessar este projeto',
    );
  }
}
