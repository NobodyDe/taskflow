import { Injectable } from '@nestjs/common';
import type {
  CreateProjectCommentInput,
  ProjectComment,
} from '@taskflow/contracts';
import { and, asc, eq, isNull } from 'drizzle-orm';
import { DrizzleService } from '@/db/drizzle.provider';
import { projectComments } from '@/db/schema';
import {
  memberColumns,
  toProjectMember,
} from '@/modules/projects/project-member';

const commentShape = {
  columns: { created_by: false },
  with: { author: { columns: memberColumns } },
} as const;

type ProjectCommentRow = Omit<ProjectComment, 'author'> & {
  author: Parameters<typeof toProjectMember>[0];
};

function toProjectComment({
  author,
  ...comment
}: ProjectCommentRow): ProjectComment {
  return { ...comment, author: toProjectMember(author) };
}

@Injectable()
export class ProjectCommentsRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async isThreadStart(projectId: string, id: string) {
    const comment = await this.drizzle.db.query.projectComments.findFirst({
      where: and(
        eq(projectComments.project_id, projectId),
        eq(projectComments.id, id),
        isNull(projectComments.parent_comment_id),
      ),
      columns: { id: true },
    });
    return !!comment;
  }

  async findAll(projectId: string): Promise<ProjectComment[]> {
    const rows = await this.drizzle.db.query.projectComments.findMany({
      ...commentShape,
      where: eq(projectComments.project_id, projectId),
      orderBy: [asc(projectComments.created_at), asc(projectComments.id)],
    });
    return rows.map(toProjectComment);
  }

  async create(
    projectId: string,
    userId: string,
    input: CreateProjectCommentInput,
  ): Promise<ProjectComment> {
    const [{ id }] = await this.drizzle.db
      .insert(projectComments)
      .values({ ...input, project_id: projectId, created_by: userId })
      .returning({ id: projectComments.id });
    const [row] = await this.drizzle.db.query.projectComments.findMany({
      ...commentShape,
      where: eq(projectComments.id, id),
    });
    return toProjectComment(row);
  }
}
