import { Injectable } from '@nestjs/common';
import { and, eq, getTableColumns, sql } from 'drizzle-orm';
import { DrizzleService } from '@/db/drizzle.provider';
import { cards, columns, projects, projects_members } from '@/db/schema';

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

  /** Uma única query: os LEFT JOINs mantêm projetos sem colunas/cards (contagem 0). */
  async findAllByUser(userId: string): Promise<ProjectWithTaskCounts[]> {
    return this.drizzle.db
      .select({
        ...getTableColumns(projects),
        tasks_total: sql<number>`count(${cards.id})::int`,
        tasks_done: sql<number>`count(${cards.id}) filter (where ${columns.is_done})::int`,
      })
      .from(projects_members)
      .innerJoin(projects, eq(projects.id, projects_members.projects_id))
      .leftJoin(columns, eq(columns.projects_id, projects.id))
      .leftJoin(cards, eq(cards.column_id, columns.id))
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
