import { sql } from 'drizzle-orm';
import {
  type AnyPgColumn,
  bigint,
  check,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { user } from './schema';

export const fileVisibilityEnum = pgEnum('file_visibility', [
  'PUBLIC',
  'PRIVATE',
]);
export const fileStatusEnum = pgEnum('file_status', ['PENDING', 'ACTIVE']);

export const storedFiles = pgTable(
  'stored_files',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    // Só a chave, nunca a URL: trocar de provedor ou de domínio não mexe no banco.
    object_key: text('object_key').notNull().unique(),
    original_name: varchar('original_name', { length: 255 }).notNull(),
    mime_type: text('mime_type').notNull(),
    size_bytes: bigint('size_bytes', { mode: 'number' }).notNull(),
    visibility: fileVisibilityEnum().notNull().default('PUBLIC'),
    status: fileStatusEnum().notNull().default('PENDING'),
    // Apagar a conta não apaga a linha: sem a chave, o objeto ficaria órfão no storage.
    owner_id: uuid('owner_id').references((): AnyPgColumn => user.id, {
      onDelete: 'set null',
    }),
    created_at: timestamp('created_at', { mode: 'string', withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [check('stored_files_size_check', sql`${t.size_bytes} > 0`)],
);
