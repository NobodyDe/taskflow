import {
  PRIORITIES,
  TASK_STATUSES,
  type RichTextDoc,
} from '@taskflow/contracts';
import { relations, sql } from 'drizzle-orm';
import {
  check,
  date,
  foreignKey,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { projects } from './projects';
import { user } from './schema';
import { taskTags } from './tags';
import { taskAttachments } from './task_attachments';
import { taskDependencies } from './task_dependencies';

export const priorityEnum = pgEnum('priority', PRIORITIES);
export const taskStatusEnum = pgEnum('task_status', TASK_STATUSES);

export const tasks = pgTable(
  'tasks',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    project_id: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    parent_task_id: uuid('parent_task_id'),
    title: varchar({ length: 80 }).notNull(),
    // Texto puro gerado de description_json, usado na busca e no card.
    description: text(),
    description_json: jsonb('description_json').$type<RichTextDoc>(),
    status: taskStatusEnum().notNull().default('todo'),
    priority: priorityEnum(),
    created_by: uuid('created_by')
      .notNull()
      .references(() => user.id),
    assigned_to: uuid('assigned_to').references(() => user.id, {
      onDelete: 'set null',
    }),
    due_date: date('due_date', { mode: 'string' }),
    completed_at: timestamp('completed_at', {
      mode: 'string',
      withTimezone: true,
    }),
    position: integer('position').notNull().default(0),
    comments: integer('comments').notNull().default(0),
    created_at: timestamp('created_at', { mode: 'string', withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp('updated_at', { mode: 'string', withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date().toISOString()),
  },
  (t) => [
    // A chave composta impede vínculos entre tarefas de projetos diferentes.
    unique('tasks_project_id_uq').on(t.project_id, t.id),
    foreignKey({
      name: 'tasks_parent_fk',
      columns: [t.project_id, t.parent_task_id],
      foreignColumns: [t.project_id, t.id],
    }).onDelete('cascade'),
    check('tasks_parent_check', sql`${t.parent_task_id} <> ${t.id}`),
    check('tasks_title_check', sql`btrim(${t.title}) <> ''`),
    check('tasks_position_check', sql`${t.position} >= 0`),
    check('tasks_comments_check', sql`${t.comments} >= 0`),
    check(
      'tasks_completion_check',
      sql`(${t.status} = 'done') = (${t.completed_at} is not null)`,
    ),
    index('tasks_project_status_position_idx').on(
      t.project_id,
      t.status,
      t.position,
    ),
    index('tasks_parent_idx').on(t.parent_task_id),
    index('tasks_assigned_to_idx').on(t.assigned_to),
    index('tasks_created_by_idx').on(t.created_by),
  ],
);

export const tasksRelations = relations(tasks, ({ one, many }) => ({
  project: one(projects, {
    fields: [tasks.project_id],
    references: [projects.id],
  }),
  creator: one(user, {
    fields: [tasks.created_by],
    references: [user.id],
    relationName: 'task_creator',
  }),
  assignee: one(user, {
    fields: [tasks.assigned_to],
    references: [user.id],
    relationName: 'task_assignee',
  }),
  parent: one(tasks, {
    fields: [tasks.parent_task_id],
    references: [tasks.id],
    relationName: 'subtasks',
  }),
  subtasks: many(tasks, { relationName: 'subtasks' }),
  tags: many(taskTags),
  attachments: many(taskAttachments),
  blocked_by: many(taskDependencies, { relationName: 'dependent_task' }),
  blocks: many(taskDependencies, { relationName: 'blocking_task' }),
}));
