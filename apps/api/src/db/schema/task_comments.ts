import type { RichTextDoc } from '@taskflow/contracts';
import { relations } from 'drizzle-orm';
import {
  foreignKey,
  index,
  jsonb,
  pgTable,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';
import { user } from './schema';
import { tasks } from './tasks';

export const taskComments = pgTable(
  'task_comments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    task_id: uuid('task_id')
      .notNull()
      .references(() => tasks.id, { onDelete: 'cascade' }),
    parent_comment_id: uuid('parent_comment_id'),
    body_json: jsonb('body_json').$type<RichTextDoc>().notNull(),
    created_by: uuid('created_by')
      .notNull()
      .references(() => user.id),
    created_at: timestamp('created_at', { mode: 'string', withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    // A chave composta impede responder um comentário de outra tarefa.
    // Também serve de índice para buscas por task_id.
    unique('task_comments_task_id_uq').on(t.task_id, t.id),
    foreignKey({
      name: 'task_comments_parent_fk',
      columns: [t.task_id, t.parent_comment_id],
      foreignColumns: [t.task_id, t.id],
    }).onDelete('cascade'),
    index('task_comments_parent_idx').on(t.parent_comment_id),
  ],
);

export const taskCommentsRelations = relations(taskComments, ({ one }) => ({
  author: one(user, {
    fields: [taskComments.created_by],
    references: [user.id],
  }),
}));
