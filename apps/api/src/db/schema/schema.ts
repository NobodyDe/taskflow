import {
  type AnyPgColumn,
  pgTable,
  char,
  timestamp,
  varchar,
  uuid,
  check,
} from 'drizzle-orm/pg-core';
import { relations, sql } from 'drizzle-orm';
import { projects_members } from './project_members';
import { storedFiles } from './stored_files';
import { tasks } from './tasks';

export const user = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    first_name: varchar({ length: 80 }).notNull(),
    last_name: varchar({ length: 80 }).notNull(),

    position: varchar({ length: 80 }).notNull(),
    color_hex: char({ length: 7 }).notNull(),
    email: varchar({ length: 255 }).notNull().unique(),
    password_hash: varchar({ length: 255 }).notNull(),
    avatar_file_id: uuid('avatar_file_id').references(
      (): AnyPgColumn => storedFiles.id,
      { onDelete: 'set null' },
    ),
    created_at: timestamp('created_at', { mode: 'string', withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp('updated_at', { mode: 'string', withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date().toISOString()),
  },
  (t) => [
    check('users_color_hex_check', sql`${t.color_hex} ~ '^#[0-9A-Fa-f]{6}$'`),
  ],
);

export const userRelations = relations(user, ({ many, one }) => ({
  avatar: one(storedFiles, {
    fields: [user.avatar_file_id],
    references: [storedFiles.id],
  }),
  projects_members: many(projects_members),
  created_tasks: many(tasks, { relationName: 'task_creator' }),
  assigned_tasks: many(tasks, { relationName: 'task_assignee' }),
}));
