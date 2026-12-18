import { projects } from './projects';
import { user } from './schema';
import {
  pgTable,
  uuid,
  varchar,
  integer,
  timestamp,
  index,
  check,
  char,
  boolean,
} from 'drizzle-orm/pg-core';
import { relations, sql } from 'drizzle-orm';
import { cards } from './card';

export const columns = pgTable(
  'columns',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    // Apagar o projeto apaga as colunas dele.
    projects_id: uuid('projects_id')
      .references(() => projects.id, { onDelete: 'cascade' })
      .notNull(),
    name: varchar({ length: 80 }).notNull(),
    color_hex: char({ length: 7 }).notNull(),
    position: integer('position').notNull(),
    // Temporário: marca a coluna cujos cards contam como concluídos.
    is_done: boolean('is_done').notNull().default(false),
    create_by: uuid('create_by')
      .references(() => user.id)
      .notNull(),
    created_at: timestamp('created_at', { mode: 'string', withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp('updated_at', { mode: 'string', withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date().toISOString()),
  },
  (t) => [
    check('columns_position_check', sql`${t.position} >= 0`),
    check('columns_color_hex_check', sql`${t.color_hex} ~ '^#[0-9A-Fa-f]{6}$'`),
    // "Colunas do projeto X, em ordem".
    index('columns_project_position_idx').on(t.projects_id, t.position),
  ],
);

export const columnsRelations = relations(columns, ({ one, many }) => ({
  projects: one(projects, {
    fields: [columns.projects_id],
    references: [projects.id],
  }),
  cards: many(cards),
}));
