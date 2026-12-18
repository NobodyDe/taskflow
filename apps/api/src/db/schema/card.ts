import { sql, relations } from 'drizzle-orm';
import {
  text,
  pgTable,
  varchar,
  uuid,
  timestamp,
  integer,
  pgEnum,
  index,
  check,
} from 'drizzle-orm/pg-core';
import { user } from './schema';
import { columns } from './columns';
import { PRIORITIES } from '@taskflow/contracts';

export const priorityEnum = pgEnum('priority', PRIORITIES);

export const cards = pgTable(
  'cards',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    title: varchar({ length: 80 }).notNull(),
    description: varchar({ length: 80 }),
    priority: priorityEnum().notNull().default('medium'),
    tags: text('tags')
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    created_by: uuid('created_by')
      .references(() => user.id)
      .notNull(),
    // Propriedade mantida em camelCase para não alterar o JSON da API;
    // só o nome da coluna no banco segue snake_case.
    dueDate: timestamp('due_date', {
      mode: 'string',
      withTimezone: true,
    }).notNull(),
    updated_at: timestamp('updated_at', { mode: 'string', withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date().toISOString()),
    created_at: timestamp('created_at', { mode: 'string', withTimezone: true })
      .notNull()
      .defaultNow(),
    // Apagar a coluna apaga os cards dela.
    column_id: uuid('column_id')
      .references(() => columns.id, { onDelete: 'cascade' })
      .notNull(),
    // Apagar o usuário só desatribui o card, não apaga o card.
    assigned_to: uuid('assigned_to').references(() => user.id, {
      onDelete: 'set null',
    }),
    position: integer('position').notNull().default(0),
    attachments: integer('attachments').notNull().default(0),
    comments: integer('comments').notNull().default(0),
  },
  (t) => [
    check('cards_position_check', sql`${t.position} >= 0`),
    check('cards_attachments_check', sql`${t.attachments} >= 0`),
    check('cards_comments_check', sql`${t.comments} >= 0`),
    // "Cards da coluna X, em ordem" (tela do quadro).
    index('cards_column_position_idx').on(t.column_id, t.position),
    // "Meus cards".
    index('cards_assigned_to_idx').on(t.assigned_to),
    index('cards_created_by_idx').on(t.created_by),
  ],
);

export const cardsRelations = relations(cards, ({ one }) => ({
  column: one(columns, {
    fields: [cards.column_id],
    references: [columns.id],
    // SEM relationName — não há ambiguidade entre cards e columns
  }),
  creator: one(user, {
    fields: [cards.created_by],
    references: [user.id],
    relationName: 'card_creator', // pareia com created_cards no userRelations
  }),
  assignee: one(user, {
    fields: [cards.assigned_to],
    references: [user.id],
    relationName: 'card_assignee',
  }),
}));
