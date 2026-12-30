import { Injectable } from '@nestjs/common';
import type {
  ProjectActivityItem,
  ProjectWithTaskCounts,
  RichTextDoc,
  UserTag,
} from '@taskflow/contracts';
import {
  and,
  asc,
  desc,
  eq,
  getTableColumns,
  inArray,
  sql,
  type SQL,
} from 'drizzle-orm';
import { type AppDatabase, DrizzleService } from '@/db/drizzle.provider';
import {
  projectComments,
  projects,
  projects_members,
  projectTags,
  storedFiles,
  taskComments,
  tasks,
  user,
  userTags,
} from '@/db/schema';
import { publicFileUrl } from '@/storage/public-file-url';
import { memberShape, toProjectMember } from './project-member';

// O vínculo com o arquivo é interno: para fora vai só a URL da foto.
const { image_file_id: _internal, ...projectColumns } =
  getTableColumns(projects);

export type ProjectRecord = Omit<typeof projects.$inferSelect, 'image_file_id'>;
export type ProjectChanges = Partial<
  Pick<
    ProjectRecord,
    'name' | 'description' | 'color_hex' | 'icon' | 'status' | 'due_at'
  >
>;
export type NewProject = typeof projects.$inferInsert & {
  member_ids: string[];
  tag_ids: string[];
  body_json: RichTextDoc | null;
};

// Subconsulta, e não JOIN, para as tags não multiplicarem a contagem de tarefas.
const projectTagsJson = sql<UserTag[]>`(
  select coalesce(
    json_agg(
      json_build_object('id', t.id, 'name', t.name, 'color_hex', t.color_hex)
      order by t.name
    ),
    '[]'
  )
  from ${projectTags} pt
  join ${userTags} t on t.id = pt.tag_id
  where pt.project_id = ${projects.id}
)`;

/** Acesso puro às tabelas `projects` e `projects_members`. */
@Injectable()
export class ProjectsRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  findAllByUser(userId: string): Promise<ProjectWithTaskCounts[]> {
    return this.findListItems(
      this.drizzle.db,
      eq(projects_members.users_id, userId),
    );
  }

  /** Tudo ou nada: uma falha em qualquer parte desfaz o projeto inteiro. */
  create({
    member_ids,
    tag_ids,
    body_json,
    ...data
  }: NewProject): Promise<ProjectWithTaskCounts> {
    return this.drizzle.db.transaction(async (tx) => {
      const [{ id }] = await tx
        .insert(projects)
        .values(data)
        .returning({ id: projects.id });
      await tx
        .insert(projects_members)
        .values(member_ids.map((users_id) => ({ projects_id: id, users_id })));
      if (tag_ids.length > 0) {
        await tx
          .insert(projectTags)
          .values(tag_ids.map((tag_id) => ({ project_id: id, tag_id })));
      }
      if (body_json) {
        await tx
          .insert(projectComments)
          .values({ project_id: id, body_json, created_by: data.owner_id });
      }
      const [created] = await this.findListItems(
        tx,
        and(eq(projects.id, id), eq(projects_members.users_id, data.owner_id)),
      );
      return created;
    });
  }

  /** O LEFT JOIN mantém projetos vazios e conta cada subtarefa uma única vez. */
  private async findListItems(
    db: AppDatabase,
    where: SQL | undefined,
  ): Promise<ProjectWithTaskCounts[]> {
    const rows = await db
      .select({
        ...projectColumns,
        image_key: storedFiles.object_key,
        tags: projectTagsJson,
        tasks_total: sql<number>`count(${tasks.id})::int`,
        tasks_done: sql<number>`count(${tasks.id}) filter (where ${tasks.status} = 'done')::int`,
      })
      .from(projects_members)
      .innerJoin(projects, eq(projects.id, projects_members.projects_id))
      .leftJoin(tasks, eq(tasks.project_id, projects.id))
      .leftJoin(storedFiles, eq(storedFiles.id, projects.image_file_id))
      .where(where)
      .groupBy(projects.id, storedFiles.id)
      .orderBy(asc(projects.created_at), asc(projects.id));
    return rows.map(({ image_key, ...project }) => ({
      ...project,
      image_url: image_key && publicFileUrl(image_key),
    }));
  }

  /** Devolve o arquivo anterior. O bloqueio impede que duas trocas simultâneas vejam o mesmo. */
  setImage(projectId: string, fileId: string | null): Promise<string | null> {
    return this.drizzle.db.transaction(async (tx) => {
      const [previous] = await tx
        .select({ fileId: projects.image_file_id })
        .from(projects)
        .where(eq(projects.id, projectId))
        .for('update');
      await tx
        .update(projects)
        .set({ image_file_id: fileId })
        .where(eq(projects.id, projectId));
      return previous?.fileId ?? null;
    });
  }

  async update(
    projectId: string,
    changes: ProjectChanges,
  ): Promise<ProjectRecord | undefined> {
    const [updated] = await this.drizzle.db
      .update(projects)
      .set({ ...changes, updated_at: new Date().toISOString() })
      .where(eq(projects.id, projectId))
      .returning(projectColumns);
    return updated;
  }

  async findMembers(projectId: string) {
    const members = this.drizzle.db
      .select({ id: projects_members.users_id })
      .from(projects_members)
      .where(eq(projects_members.projects_id, projectId));
    const rows = await this.drizzle.db.query.user.findMany({
      ...memberShape,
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
            avatar: { object_key: storedFiles.object_key },
          })
          .from(tasks)
          .innerJoin(user, eq(user.id, tasks.created_by))
          .leftJoin(storedFiles, eq(storedFiles.id, user.avatar_file_id))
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
            avatar: { object_key: storedFiles.object_key },
          })
          .from(taskComments)
          .innerJoin(tasks, eq(tasks.id, taskComments.task_id))
          .innerJoin(user, eq(user.id, taskComments.created_by))
          .leftJoin(storedFiles, eq(storedFiles.id, user.avatar_file_id))
          .where(eq(tasks.project_id, projectId))
          .orderBy(desc(taskComments.created_at), desc(taskComments.id))
          .limit(limit),
        this.drizzle.db
          .select({
            id: projectComments.id,
            created_at: projectComments.created_at,
            actor: actorSelect,
            avatar: { object_key: storedFiles.object_key },
          })
          .from(projectComments)
          .innerJoin(user, eq(user.id, projectComments.created_by))
          .leftJoin(storedFiles, eq(storedFiles.id, user.avatar_file_id))
          .where(eq(projectComments.project_id, projectId))
          .orderBy(desc(projectComments.created_at), desc(projectComments.id))
          .limit(limit),
      ]);

    const items: ProjectActivityItem[] = [
      ...createdTasks.map((row) => ({
        id: `task_created:${row.id}`,
        type: 'task_created' as const,
        created_at: row.created_at,
        actor: toProjectMember({ ...row.actor, avatar: row.avatar }),
        task_id: row.task_id,
        task_title: row.task_title,
      })),
      ...recentTaskComments.map((row) => ({
        id: `task_comment:${row.id}`,
        type: 'task_comment' as const,
        created_at: row.created_at,
        actor: toProjectMember({ ...row.actor, avatar: row.avatar }),
        task_id: row.task_id,
        task_title: row.task_title,
      })),
      ...recentProjectComments.map((row) => ({
        id: `project_comment:${row.id}`,
        type: 'project_comment' as const,
        created_at: row.created_at,
        actor: toProjectMember({ ...row.actor, avatar: row.avatar }),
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
