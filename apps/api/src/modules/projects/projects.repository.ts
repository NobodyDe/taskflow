import { Injectable } from '@nestjs/common';
import type { ProjectActivityItem } from '@taskflow/contracts';
import { and, asc, desc, eq, getTableColumns, inArray, sql } from 'drizzle-orm';
import { DrizzleService } from '@/db/drizzle.provider';
import {
  projectComments,
  projects,
  projects_members,
  taskComments,
  tasks,
  user,
} from '@/db/schema';
import { memberColumns, toProjectMember } from './project-member';

export type ProjectRecord = typeof projects.$inferSelect;
export type ProjectChanges = Partial<
  Pick<
    ProjectRecord,
    'name' | 'description' | 'color_hex' | 'status' | 'due_at'
  >
>;
export type ProjectWithTaskCounts = ProjectRecord & {
  tasks_total: number;
  tasks_done: number;
};

/** Acesso puro às tabelas `projects` e `projects_members`. */
@Injectable()
export class ProjectsRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  /** O LEFT JOIN mantém projetos vazios e conta cada subtarefa uma única vez. */
  async findAllByUser(userId: string): Promise<ProjectWithTaskCounts[]> {
    return this.drizzle.db
      .select({
        ...getTableColumns(projects),
        tasks_total: sql<number>`count(${tasks.id})::int`,
        tasks_done: sql<number>`count(${tasks.id}) filter (where ${tasks.status} = 'done')::int`,
      })
      .from(projects_members)
      .innerJoin(projects, eq(projects.id, projects_members.projects_id))
      .leftJoin(tasks, eq(tasks.project_id, projects.id))
      .where(eq(projects_members.users_id, userId))
      .groupBy(projects.id);
  }

  async update(
    projectId: string,
    changes: ProjectChanges,
  ): Promise<ProjectRecord | undefined> {
    const [updated] = await this.drizzle.db
      .update(projects)
      .set({ ...changes, updated_at: new Date().toISOString() })
      .where(eq(projects.id, projectId))
      .returning();
    return updated;
  }

  async findMembers(projectId: string) {
    const members = this.drizzle.db
      .select({ id: projects_members.users_id })
      .from(projects_members)
      .where(eq(projects_members.projects_id, projectId));
    const rows = await this.drizzle.db.query.user.findMany({
      columns: memberColumns,
      where: inArray(user.id, members),
      orderBy: [asc(user.first_name), asc(user.last_name), asc(user.id)],
    });
    return rows.map(toProjectMember);
  }

  /** Coberto pelo índice único (projects_id, users_id): não toca a tabela. */
  async findMemberIds(projectId: string): Promise<string[]> {
    const rows = await this.drizzle.db
      .select({ userId: projects_members.users_id })
      .from(projects_members)
      .where(eq(projects_members.projects_id, projectId));
    return rows.map((r) => r.userId);
  }

  async isOwner(projectId: string, userId: string): Promise<boolean> {
    const found = await this.drizzle.db.query.projects.findFirst({
      where: and(eq(projects.id, projectId), eq(projects.owner_id, userId)),
      columns: { id: true },
    });
    return !!found;
  }

  async isMember(projectId: string, userId: string): Promise<boolean> {
    const found = await this.drizzle.db.query.projects_members.findFirst({
      where: and(
        eq(projects_members.projects_id, projectId),
        eq(projects_members.users_id, userId),
      ),
      columns: { id: true },
    });
    return !!found;
  }

  async findRecentActivity(
    projectId: string,
    limit: number,
  ): Promise<ProjectActivityItem[]> {
    const actorSelect = {
      id: user.id,
      first_name: user.first_name,
      last_name: user.last_name,
      position: user.position,
      color_hex: user.color_hex,
    };

    const [createdTasks, recentTaskComments, recentProjectComments] =
      await Promise.all([
        this.drizzle.db
          .select({
            id: tasks.id,
            created_at: tasks.created_at,
            task_id: tasks.id,
            task_title: tasks.title,
            actor: actorSelect,
          })
          .from(tasks)
          .innerJoin(user, eq(user.id, tasks.created_by))
          .where(eq(tasks.project_id, projectId))
          .orderBy(desc(tasks.created_at), desc(tasks.id))
          .limit(limit),
        this.drizzle.db
          .select({
            id: taskComments.id,
            created_at: taskComments.created_at,
            task_id: tasks.id,
            task_title: tasks.title,
            actor: actorSelect,
          })
          .from(taskComments)
          .innerJoin(tasks, eq(tasks.id, taskComments.task_id))
          .innerJoin(user, eq(user.id, taskComments.created_by))
          .where(eq(tasks.project_id, projectId))
          .orderBy(desc(taskComments.created_at), desc(taskComments.id))
          .limit(limit),
        this.drizzle.db
          .select({
            id: projectComments.id,
            created_at: projectComments.created_at,
            actor: actorSelect,
          })
          .from(projectComments)
          .innerJoin(user, eq(user.id, projectComments.created_by))
          .where(eq(projectComments.project_id, projectId))
          .orderBy(desc(projectComments.created_at), desc(projectComments.id))
          .limit(limit),
      ]);

    const items: ProjectActivityItem[] = [
      ...createdTasks.map((row) => ({
        id: `task_created:${row.id}`,
        type: 'task_created' as const,
        created_at: row.created_at,
        actor: toProjectMember(row.actor),
        task_id: row.task_id,
        task_title: row.task_title,
      })),
      ...recentTaskComments.map((row) => ({
        id: `task_comment:${row.id}`,
        type: 'task_comment' as const,
        created_at: row.created_at,
        actor: toProjectMember(row.actor),
        task_id: row.task_id,
        task_title: row.task_title,
      })),
      ...recentProjectComments.map((row) => ({
        id: `project_comment:${row.id}`,
        type: 'project_comment' as const,
        created_at: row.created_at,
        actor: toProjectMember(row.actor),
        task_id: null,
        task_title: null,
      })),
    ];

    return items
      .sort((a, b) => {
        const diff = Date.parse(b.created_at) - Date.parse(a.created_at);
        return diff !== 0 ? diff : b.id.localeCompare(a.id);
      })
      .slice(0, limit);
  }
}
