import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema';
import { sql } from 'drizzle-orm';
import 'dotenv/config';
const url = process.env.DATABASE_URL;

const pool = new Pool({ connectionString: url });
const db = drizzle(pool, { schema });

async function main(): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.execute(sql`TRUNCATE cards CASCADE`);

    await tx.insert(schema.cards).values([
      {
        title: 'Configurar ambiente de dev',
        description: 'Instalar Docker, PostgreSQL e rodar migrations',
        priority: 'critical',
        tags: ['devOps', 'sql', 'infra'],
        position: 0,
        assigned_to: '01KS9W39CF1KM45EPSZ3FWFVHX',
        column_id: '01KS9W39CV9SESSA6VPFM711GH',
        created_by: '01KS9W39CF1KM45EPSZ3FWFVHX',
        dueDate: '2026-05-20 00:00:00',
      },
      {
        title: 'Implementar autenticação JWT',
        description: 'Passport + JWT strategy com refresh token',
        priority: 'high',
        tags: ['seguranca', 'javascript', 'backend'],
        position: 1,
        assigned_to: '01KS9W39CF1KM45EPSZ3FWFVHX',
        column_id: '01KS9W39CVQV12H9TF5PE2WJZ6',
        created_by: '01KS9W39CF1KM45EPSZ3FWFVHX',
        dueDate: '2026-05-25 00:00:00',
      },
      {
        title: 'Criar repositório Git',
        description: 'Inicializar repo, configurar .gitignore e push inicial',
        priority: 'low',
        tags: ['git', 'versionamento', 'ci/cd'],
        position: 2,
        assigned_to: '01KS9W39CF1KM45EPSZ3FWFVHX',
        column_id: '01KS9W39CV3C70KF99KS4HGJMM',
        created_by: '01KS9W39CF1KM45EPSZ3FWFVHX',
        dueDate: '2026-05-10 00:00:00',
      },
    ]);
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
