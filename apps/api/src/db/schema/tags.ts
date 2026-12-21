import { relations, sql } from 'drizzle-orm';
import {
  char,
  check,
  foreignKey,
  index,
  pgTable,
  primaryKey,
  text,
  unique,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { projects } from './projects';
import { tasks } from './tasks';

export const tags = pgTable(
  'tags',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    project_id: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    name: text().notNull(),
    color_hex: char({ length: 7 }).notNull(),
  },
  (t) => [
    unique('tags_project_id_uq').on(t.project_id, t.id),
    uniqueIndex('tags_project_name_uq').on(
      t.project_id,
      sql`lower(btrim(${t.name}))`,
    ),
    check('tags_name_check', sql`btrim(${t.name}) <> ''`),
    check('tags_color_hex_check', sql`${t.color_hex} ~ '^#[0-9A-Fa-f]{6}$'`),
  ],
);

export const taskTags = pgTable(
  'task_tags',
  {
    project_id: uuid('project_id').notNull(),
    task_id: uuid('task_id').notNull(),
    tag_id: uuid('tag_id').notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.task_id, t.tag_id] }),
    foreignKey({
      name: 'task_tags_task_fk',
      columns: [t.project_id, t.task_id],
      foreignColumns: [tasks.project_id, tasks.id],
    }).onDelete('cascade'),
    foreignKey({
      name: 'task_tags_tag_fk',
      columns: [t.project_id, t.tag_id],
      foreignColumns: [tags.project_id, tags.id],
    }).onDelete('cascade'),
    index('task_tags_tag_idx').on(t.tag_id),
  ],
);

export const tagsRelations = relations(tags, ({ one, many }) => ({
  project: one(projects, {
    fields: [tags.project_id],
    references: [projects.id],
  }),
  tasks: many(taskTags),
}));

export const taskTagsRelations = relations(taskTags, ({ one }) => ({
  task: one(tasks, { fields: [taskTags.task_id], references: [tasks.id] }),
  tag: one(tags, { fields: [taskTags.tag_id], references: [tags.id] }),
}));
