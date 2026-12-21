import { Injectable } from '@nestjs/common';
import { and, asc, eq, getTableColumns, inArray, sql } from 'drizzle-orm';
import { DrizzleService } from '@/db/drizzle.provider';
import { projects, projects_members, tasks, user } from '@/db/schema';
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
}
