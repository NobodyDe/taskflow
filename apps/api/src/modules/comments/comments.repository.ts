import { Injectable } from '@nestjs/common';
import type { CreateTaskCommentInput, TaskComment } from '@taskflow/contracts';
import { and, asc, eq, isNull, sql } from 'drizzle-orm';
import { DrizzleService } from '@/db/drizzle.provider';
import { taskComments, tasks } from '@/db/schema';
import {
  memberColumns,
  toProjectMember,
} from '@/modules/projects/project-member';

const commentShape = {
  columns: { created_by: false },
  with: { author: { columns: memberColumns } },
} as const;

type CommentRow = Omit<TaskComment, 'author'> & {
  author: Parameters<typeof toProjectMember>[0];
};

function toTaskComment({ author, ...comment }: CommentRow): TaskComment {
  return { ...comment, author: toProjectMember(author) };
}

@Injectable()
export class CommentsRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async taskExists(projectId: string, taskId: string) {
    const task = await this.drizzle.db.query.tasks.findFirst({
      where: and(eq(tasks.project_id, projectId), eq(tasks.id, taskId)),
      columns: { id: true },
    });
    return !!task;
  }

  async isThreadStart(taskId: string, id: string) {
    const comment = await this.drizzle.db.query.taskComments.findFirst({
      where: and(
        eq(taskComments.task_id, taskId),
        eq(taskComments.id, id),
        isNull(taskComments.parent_comment_id),
      ),
      columns: { id: true },
    });
    return !!comment;
  }

  async findAll(taskId: string): Promise<TaskComment[]> {
    const rows = await this.drizzle.db.query.taskComments.findMany({
      ...commentShape,
      where: eq(taskComments.task_id, taskId),
      orderBy: [asc(taskComments.created_at), asc(taskComments.id)],
    });
    return rows.map(toTaskComment);
  }

  // O comentário e o contador exibido no card são gravados juntos.
  async create(
    taskId: string,
    userId: string,
    input: CreateTaskCommentInput,
  ): Promise<TaskComment> {
    return this.drizzle.db.transaction(async (tx) => {
      const [{ id }] = await tx
        .insert(taskComments)
        .values({ ...input, task_id: taskId, created_by: userId })
        .returning({ id: taskComments.id });
      await tx
        .update(tasks)
        .set({ comments: sql`${tasks.comments} + 1` })
        .where(eq(tasks.id, taskId));
      const [row] = await tx.query.taskComments.findMany({
        ...commentShape,
        where: eq(taskComments.id, id),
      });
      return toTaskComment(row);
    });
  }
}
