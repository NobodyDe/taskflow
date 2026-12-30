import { Injectable } from '@nestjs/common';
import type {
  TaskDetails,
  CreateTaskInput,
  UpdateTaskInput,
  TaskStatus,
  TaskSummary,
  TaskWithBody,
} from '@taskflow/contracts';
import { and, asc, eq, inArray, ne, sql } from 'drizzle-orm';
import { type AppDatabase, DrizzleService } from '@/db/drizzle.provider';
import {
  projects,
  projects_members,
  tags,
  taskTags,
  taskAttachments,
  taskDependencies,
  tasks,
} from '@/db/schema';
import {
  memberShape,
  toProjectMember,
} from '@/modules/projects/project-member';

const taskInProject = (projectId: string, id: string) =>
  and(eq(tasks.project_id, projectId), eq(tasks.id, id));

const withoutBody = { description_json: false } as const;

const taskRelations = {
  assignee: memberShape,
  tags: { columns: {}, with: { tag: true } },
} as const;

const attachmentsCountExtra = {
  attachments_count:
    sql<number>`(select count(*)::int from ${taskAttachments} a where a.task_id = ${tasks.id})`.as(
      'attachments_count',
    ),
} as const;

@Injectable()
export class TasksRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async findAll(projectId: string): Promise<TaskSummary[]> {
    const rows = await this.drizzle.db.query.tasks.findMany({
      columns: withoutBody,
      where: eq(tasks.project_id, projectId),
      orderBy: [asc(tasks.status), asc(tasks.position), asc(tasks.id)],
      with: taskRelations,
      extras: attachmentsCountExtra,
    });
    return rows.map(({ assignee, tags, ...task }) => ({
      ...task,
      assignee: assignee && toProjectMember(assignee),
      tags: tags.map(({ tag }) => tag),
    }));
  }

  async findAllForUser(userId: string): Promise<TaskSummary[]> {
    const userProjectIds = this.drizzle.db
      .select({ id: projects_members.projects_id })
      .from(projects_members)
      .where(eq(projects_members.users_id, userId));

    const rows = await this.drizzle.db.query.tasks.findMany({
      columns: withoutBody,
      where: inArray(tasks.project_id, userProjectIds),
      orderBy: [asc(tasks.status), asc(tasks.position), asc(tasks.id)],
      with: taskRelations,
      extras: attachmentsCountExtra,
    });
    return rows.map(({ assignee, tags, ...task }) => ({
      ...task,
      assignee: assignee && toProjectMember(assignee),
      tags: tags.map(({ tag }) => tag),
    }));
  }

  async findOne(
    projectId: string,
    id: string,
  ): Promise<TaskDetails | undefined> {
    const row = await this.drizzle.db.query.tasks.findFirst({
      where: taskInProject(projectId, id),
      with: {
        ...taskRelations,
        subtasks: {
          columns: withoutBody,
          orderBy: [asc(tasks.position), asc(tasks.id)],
        },
        blocked_by: {
          columns: {},
          with: { blocker: { columns: withoutBody } },
        },
        attachments: { columns: { storage_key: false } },
      },
    });
    if (!row) return undefined;
    const { assignee, tags, blocked_by, ...task } = row;
    return {
      ...task,
      assignee: assignee && toProjectMember(assignee),
      tags: tags.map(({ tag }) => tag),
      blocked_by: blocked_by.map(({ blocker }) => blocker),
    };
  }

  // Serializa apenas escritas do mesmo projeto para duas criações não
  // escolherem a mesma posição e para manter estáveis as transições de status.
  write<T>(
    projectId: string,
    action: (tx: AppDatabase) => Promise<T>,
  ): Promise<T> {
    return this.drizzle.db.transaction(async (tx) => {
      await tx
        .select({ id: projects.id })
        .from(projects)
        .where(eq(projects.id, projectId))
        .for('no key update');
      return action(tx);
    });
  }

  async isMember(tx: AppDatabase, projectId: string, userId: string) {
    const [member] = await tx
      .select({ id: projects_members.id })
      .from(projects_members)
      .where(
        and(
          eq(projects_members.projects_id, projectId),
          eq(projects_members.users_id, userId),
        ),
      )
      .for('key share');
    return !!member;
  }

  async currentStatus(
    tx: AppDatabase,
    projectId: string,
    id: string,
  ): Promise<TaskStatus | undefined> {
    const [task] = await tx
      .select({ status: tasks.status })
      .from(tasks)
      .where(taskInProject(projectId, id))
      .for('update');
    return task?.status;
  }

  async hasSubtasks(tx: AppDatabase, projectId: string, id: string) {
    const child = await tx.query.tasks.findFirst({
      where: and(eq(tasks.project_id, projectId), eq(tasks.parent_task_id, id)),
      columns: { id: true },
    });
    return !!child;
  }

  openBlockers(tx: AppDatabase, projectId: string, id: string) {
    return tx
      .select({ id: tasks.id, title: tasks.title })
      .from(taskDependencies)
      .innerJoin(tasks, eq(tasks.id, taskDependencies.blocked_by_task_id))
      .where(
        and(
          eq(taskDependencies.project_id, projectId),
          eq(taskDependencies.task_id, id),
          ne(tasks.status, 'done'),
        ),
      );
  }

  async replaceTags(
    tx: AppDatabase,
    projectId: string,
    taskId: string,
    ids: string[],
  ) {
    const selected = ids.length
      ? await tx
          .select({ id: tags.id })
          .from(tags)
          .where(and(eq(tags.project_id, projectId), inArray(tags.id, ids)))
          .for('key share')
      : [];
    if (selected.length !== ids.length) return false;

    await tx
      .delete(taskTags)
      .where(
        and(eq(taskTags.project_id, projectId), eq(taskTags.task_id, taskId)),
      );
    if (selected.length) {
      await tx.insert(taskTags).values(
        selected.map(({ id }) => ({
          project_id: projectId,
          task_id: taskId,
          tag_id: id,
        })),
      );
    }
    return true;
  }

  private async nextPosition(
    tx: AppDatabase,
    projectId: string,
    status: TaskStatus,
  ) {
    const [row] = await tx
      .select({
        position: sql<number>`coalesce(max(${tasks.position}), -1) + 1`,
      })
      .from(tasks)
      .where(and(eq(tasks.project_id, projectId), eq(tasks.status, status)));
    return row.position;
  }

  async create(
    tx: AppDatabase,
    projectId: string,
    userId: string,
    data: CreateTaskInput,
  ): Promise<TaskWithBody> {
    const position = await this.nextPosition(
      tx,
      projectId,
      data.status ?? 'todo',
    );
    const [task] = await tx
      .insert(tasks)
      .values({
        ...data,
        project_id: projectId,
        created_by: userId,
        position,
      })
      .returning();
    return task;
  }

  async update(
    tx: AppDatabase,
    projectId: string,
    id: string,
    previous: TaskStatus,
    changes: UpdateTaskInput,
  ): Promise<TaskWithBody> {
    const position =
      changes.status && changes.status !== previous
        ? await this.nextPosition(tx, projectId, changes.status)
        : undefined;
    const [task] = await tx
      .update(tasks)
      .set({ ...changes, position, updated_at: new Date().toISOString() })
      .where(taskInProject(projectId, id))
      .returning();
    return task;
  }

  async remove(tx: AppDatabase, projectId: string, id: string) {
    await tx.delete(tasks).where(taskInProject(projectId, id));
  }
}
