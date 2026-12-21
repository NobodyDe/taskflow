import { relations, sql } from 'drizzle-orm';
import {
  bigint,
  check,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { tasks } from './tasks';
import { user } from './schema';

export const taskAttachments = pgTable(
  'task_attachments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    task_id: uuid('task_id')
      .notNull()
      .references(() => tasks.id, { onDelete: 'cascade' }),
    storage_key: text('storage_key').notNull().unique(),
    original_name: text('original_name').notNull(),
    mime_type: text('mime_type').notNull(),
    size: bigint('size', { mode: 'number' }).notNull(),
    uploaded_by: uuid('uploaded_by')
      .notNull()
      .references(() => user.id),
    created_at: timestamp('created_at', { mode: 'string', withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    check('task_attachments_size_check', sql`${t.size} >= 0`),
    index('task_attachments_task_idx').on(t.task_id),
  ],
);

export const taskAttachmentsRelations = relations(
  taskAttachments,
  ({ one }) => ({
    task: one(tasks, {
      fields: [taskAttachments.task_id],
      references: [tasks.id],
    }),
    uploader: one(user, {
      fields: [taskAttachments.uploaded_by],
      references: [user.id],
    }),
  }),
);
