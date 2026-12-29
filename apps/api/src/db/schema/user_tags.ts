import { sql } from 'drizzle-orm';
import {
  char,
  check,
  index,
  pgTable,
  primaryKey,
  text,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { projects } from './projects';
import { user } from './schema';

// Catálogo de cada usuário: ao criar um projeto, ele ainda não existe para ser dono das tags.
export const userTags = pgTable(
  'user_tags',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    user_id: uuid('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    name: text().notNull(),
    color_hex: char({ length: 7 }).notNull(),
  },
  (t) => [
    uniqueIndex('user_tags_user_name_uq').on(
      t.user_id,
      sql`lower(btrim(${t.name}))`,
    ),
    check('user_tags_name_check', sql`btrim(${t.name}) <> ''`),
    check(
      'user_tags_color_hex_check',
      sql`${t.color_hex} ~ '^#[0-9A-Fa-f]{6}$'`,
    ),
  ],
);

export const projectTags = pgTable(
  'project_tags',
  {
    project_id: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    tag_id: uuid('tag_id')
      .notNull()
      .references(() => userTags.id, { onDelete: 'cascade' }),
  },
  (t) => [
    primaryKey({ columns: [t.project_id, t.tag_id] }),
    index('project_tags_tag_idx').on(t.tag_id),
  ],
);
