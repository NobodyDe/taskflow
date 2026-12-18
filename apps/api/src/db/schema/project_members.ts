import { relations } from 'drizzle-orm';
import { projects } from './projects';
import { user } from './schema';
import { pgTable, uuid, index, unique } from 'drizzle-orm/pg-core';

export const projects_members = pgTable(
  'projects_members',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    projects_id: uuid('projects_id')
      .references(() => projects.id, { onDelete: 'cascade' })
      .notNull(),
    users_id: uuid('users_id')
      .references(() => user.id, { onDelete: 'cascade' })
      .notNull(),
  },
  (t) => [
    // Um usuário só pode ser membro uma vez por projeto.
    // Também serve de índice para buscas por projects_id.
    unique('projects_members_project_user_uq').on(t.projects_id, t.users_id),
    // "Projetos do usuário X".
    index('projects_members_users_id_idx').on(t.users_id),
  ],
);

export const projectsMembersRelations = relations(
  projects_members,
  ({ one }) => ({
    users: one(user, {
      fields: [projects_members.users_id],
      references: [user.id],
    }),
    projects: one(projects, {
      fields: [projects_members.projects_id],
      references: [projects.id],
    }),
  }),
);
