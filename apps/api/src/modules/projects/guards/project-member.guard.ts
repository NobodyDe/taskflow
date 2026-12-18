import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ProjectsService } from '../projects.service';
import { AuthenticatedUser } from '../../users/types/authenticateUser.interface';

type ProjectIdSource = { projectId?: string } | undefined;

interface ProjectScopedRequest {
  user?: AuthenticatedUser;
  body?: ProjectIdSource;
  query?: ProjectIdSource;
  params?: ProjectIdSource;
}

@Injectable()
export class ProjectMemberGuard implements CanActivate {
  constructor(private readonly projectsService: ProjectsService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<ProjectScopedRequest>();
    const userId = request.user?.userId;
    const projectId =
      request.body?.projectId ??
      request.query?.projectId ??
      request.params?.projectId;

    if (!userId || !projectId) {
      throw new ForbiddenException('Dados insuficients');
    }

    if (await this.projectsService.hasAccess(projectId, userId)) return true;

    throw new ForbiddenException(
      'Você não tem permissão para acessar este projeto',
    );
  }
}
