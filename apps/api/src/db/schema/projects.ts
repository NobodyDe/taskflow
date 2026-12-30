import {
  pgTable,
  char,
  timestamp,
  varchar,
  uuid,
  index,
  check,
  pgEnum,
} from 'drizzle-orm/pg-core';
import { user } from './schema';
import { relations, sql } from 'drizzle-orm';
import { PROJECT_STATUSES } from '@taskflow/contracts';
import { projects_members } from './project_members';
import { projectComments } from './project_comments';
import { storedFiles } from './stored_files';
import { tasks } from './tasks';
import { tags } from './tags';

export const projectStatusEnum = pgEnum('project_status', PROJECT_STATUSES);

export const projects = pgTable(
  'projects',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: varchar({ length: 120 }).notNull(),
    description: varchar({ length: 2000 }).notNull(),
    color_hex: char({ length: 7 }).notNull(),
    // Só o nome: o front tem os desenhos e mostra o ícone padrão quando é nulo.
    icon: varchar({ length: 40 }),
    status: projectStatusEnum().notNull().default('backlog'),
    // Prazo padrão: 30 dias após a criação, calculado pelo próprio Postgres.
    due_at: timestamp('due_at', { mode: 'string', withTimezone: true })
      .notNull()
      .default(sql`now() + interval '30 days'`),
    // Apagar o dono apaga os projetos dele e suas tarefas.
    owner_id: uuid('owner_id')
      .references(() => user.id, { onDelete: 'cascade' })
      .notNull(),
    // Responsável pelo projeto. Não dá permissão extra: quem manda é o dono.
    lead_id: uuid('lead_id').references(() => user.id, {
      onDelete: 'set null',
    }),
    image_file_id: uuid('image_file_id').references(() => storedFiles.id, {
      onDelete: 'set null',
    }),
    created_at: timestamp('created_at', { mode: 'string', withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp('updated_at', { mode: 'string', withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date().toISOString()),
  },
  (t) => [
    check(
      'projects_color_hex_check',
      sql`${t.color_hex} ~ '^#[0-9A-Fa-f]{6}$'`,
    ),
    index('projects_owner_id_idx').on(t.owner_id),
  ],
);

export const projectsRelations = relations(projects, ({ many, one }) => ({
  owner: one(user, {
    fields: [projects.owner_id],
    references: [user.id],
  }),
  projects_members: many(projects_members),
  tasks: many(tasks),
  tags: many(tags),
  projectComments: many(projectComments),
}));
