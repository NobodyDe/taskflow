import { relations, sql } from 'drizzle-orm';
import {
  check,
  foreignKey,
  index,
  pgTable,
  primaryKey,
  uuid,
} from 'drizzle-orm/pg-core';
import { tasks } from './tasks';

export const taskDependencies = pgTable(
  'task_dependencies',
  {
    project_id: uuid('project_id').notNull(),
    task_id: uuid('task_id').notNull(),
    blocked_by_task_id: uuid('blocked_by_task_id').notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.task_id, t.blocked_by_task_id] }),
    check(
      'task_dependencies_self_check',
      sql`${t.task_id} <> ${t.blocked_by_task_id}`,
    ),
    foreignKey({
      name: 'task_dependencies_task_fk',
      columns: [t.project_id, t.task_id],
      foreignColumns: [tasks.project_id, tasks.id],
    }).onDelete('cascade'),
    foreignKey({
      name: 'task_dependencies_blocker_fk',
      columns: [t.project_id, t.blocked_by_task_id],
      foreignColumns: [tasks.project_id, tasks.id],
    }).onDelete('cascade'),
    index('task_dependencies_blocker_idx').on(t.blocked_by_task_id),
  ],
);

export const taskDependenciesRelations = relations(
  taskDependencies,
  ({ one }) => ({
    task: one(tasks, {
      fields: [taskDependencies.task_id],
      references: [tasks.id],
      relationName: 'dependent_task',
    }),
    blocker: one(tasks, {
      fields: [taskDependencies.blocked_by_task_id],
      references: [tasks.id],
      relationName: 'blocking_task',
    }),
  }),
);
