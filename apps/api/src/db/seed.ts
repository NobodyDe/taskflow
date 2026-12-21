import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';
import { inArray } from 'drizzle-orm';
import * as bcrypt from 'bcrypt';

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error('DATABASE_URL não definida');
}

const pool = new Pool({ connectionString: url });
const db = drizzle(pool, { schema });

async function main(): Promise<void> {
  // Gera os hashes FORA da transaction (operação CPU-intensive)
  const henriqueHash = await bcrypt.hash('senha123', 10);
  const mariaHash = await bcrypt.hash('senha456', 10);

  await db.transaction(async (tx) => {
    const existing = await tx.query.user.findFirst({
      columns: { id: true },
      where: inArray(schema.user.email, [
        'henrique@email.com',
        'maria@email.com',
      ]),
    });
    if (existing) {
      console.log(
        'Usuário de demonstração já cadastrado. Dados existentes preservados.',
      );
      return;
    }
    // ─── Criar Usuários ───────────────────────────────────────────
    const [henrique, maria] = await tx
      .insert(schema.user)
      .values([
        {
          first_name: 'Henrique',
          last_name: 'Santos',
          color_hex: '#3366CC',
          position: 'Developer',
          email: 'henrique@email.com',
          password_hash: henriqueHash,
        },
        {
          first_name: 'Maria',
          last_name: 'Oliveira',
          color_hex: '#EF4444',
          position: 'Designer',
          email: 'maria@email.com',
          password_hash: mariaHash,
        },
      ])
      .returning({ id: schema.user.id });

    if (!henrique || !maria) {
      throw new Error('Falha ao criar usuários seed');
    }

    // ─── Projetos do Henrique ─────────────────────────────────────
    const [dashboardV2, mobileApp] = await tx
      .insert(schema.projects)
      .values([
        {
          name: 'Dashboard v2',
          description:
            'Complete redesign of the main dashboard with new features',
          color_hex: '#22C55E',
          owner_id: henrique.id,
        },
        {
          name: 'Mobile App',
          description: 'iOS and Android native application',
          color_hex: '#8B5CF6',
          owner_id: henrique.id,
        },
      ])
      .returning({ id: schema.projects.id, name: schema.projects.name });

    // ─── Projeto da Maria ─────────────────────────────────────────
    const [designSystem] = await tx
      .insert(schema.projects)
      .values({
        name: 'Design System',
        description: 'Component library and design tokens for the platform',
        color_hex: '#F59E0B',
        owner_id: maria.id,
      })
      .returning({ id: schema.projects.id, name: schema.projects.name });

    if (!dashboardV2 || !mobileApp || !designSystem) {
      throw new Error('Falha ao criar projetos seed');
    }

    // ─── Membros dos Projetos ─────────────────────────────────────
    await tx.insert(schema.projects_members).values([
      { projects_id: dashboardV2.id, users_id: henrique.id },
      { projects_id: mobileApp.id, users_id: henrique.id },
      { projects_id: designSystem.id, users_id: maria.id },
    ]);

    const [setup, auth] = await tx
      .insert(schema.tasks)
      .values([
        {
          project_id: dashboardV2.id,
          title: 'Configurar ambiente de dev',
          description: 'Instalar Docker, PostgreSQL e rodar migrations',
          created_by: henrique.id,
          assigned_to: henrique.id,
          priority: 'critical',
          due_date: '2026-05-20',
        },
        {
          project_id: dashboardV2.id,
          title: 'Implementar autenticação JWT',
          description: 'Passport + JWT strategy com refresh token',
          status: 'in_progress',
          priority: 'high',
          created_by: henrique.id,
          due_date: '2026-05-25',
        },
        {
          project_id: dashboardV2.id,
          title: 'Criar repositório Git',
          status: 'done',
          created_by: henrique.id,
        },
        {
          project_id: designSystem.id,
          title: 'Criar paleta de cores',
          created_by: maria.id,
        },
      ])
      .returning({ id: schema.tasks.id });

    await tx.insert(schema.tasks).values({
      project_id: dashboardV2.id,
      parent_task_id: auth.id,
      title: 'Revisar configuração do JWT',
      created_by: henrique.id,
      status: 'review',
    });

    const [backend] = await tx
      .insert(schema.tags)
      .values({
        project_id: dashboardV2.id,
        name: 'Backend',
        color_hex: '#00b8c4',
      })
      .returning({ id: schema.tags.id });

    await tx.insert(schema.taskTags).values({
      project_id: dashboardV2.id,
      task_id: auth.id,
      tag_id: backend.id,
    });
    await tx.insert(schema.taskDependencies).values({
      project_id: dashboardV2.id,
      task_id: auth.id,
      blocked_by_task_id: setup.id,
    });
  });
}

main()
  .catch((err: unknown) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
