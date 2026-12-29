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
import { projects } from './projects';
import { user } from './schema';

export const projectComments = pgTable(
  'project_comments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    project_id: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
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
    // A chave composta impede responder um comentário de outro projeto.
    unique('project_comments_project_id_uq').on(t.project_id, t.id),
    foreignKey({
      name: 'project_comments_parent_fk',
      columns: [t.project_id, t.parent_comment_id],
      foreignColumns: [t.project_id, t.id],
    }).onDelete('cascade'),
    index('project_comments_parent_idx').on(t.parent_comment_id),
  ],
);

export const projectCommentsRelations = relations(
  projectComments,
  ({ one }) => ({
    project: one(projects, {
      fields: [projectComments.project_id],
      references: [projects.id],
    }),
    author: one(user, {
      fields: [projectComments.created_by],
      references: [user.id],
    }),
  }),
);
