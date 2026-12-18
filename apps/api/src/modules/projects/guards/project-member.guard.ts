import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ProjectsService } from '../projects.service';

@Injectable()
export class ProjectMemberGuard implements CanActivate {
  constructor(private readonly projectsService: ProjectsService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.user?.userId as string | null;
    const projectId = (request.body?.projectId ??
      request.query?.projectId ??
      request.params?.projectId) as string | null;

    if (!userId || !projectId) {
      throw new ForbiddenException('Dados insuficients');
    }

    if (await this.projectsService.hasAccess(projectId, userId)) return true;

    throw new ForbiddenException(
      'Você não tem permissão para acessar este projeto',
    );
  }
}
