import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import type {
  ProjectComment,
  ProjectMember,
  ProjectWithTaskCounts,
  UserTag,
} from '@taskflow/contracts';
import { eq, inArray } from 'drizzle-orm';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '@/app.module';
import { DrizzleService, type AppDatabase } from '@/db/drizzle.provider';
import { projects, user, userTags } from '@/db/schema';
import { ProjectsRepository } from '@/modules/projects/projects.repository';
import { RedisService } from '@/redis/redis.service';

const DAY_MS = 24 * 60 * 60 * 1000;

describe('Criação de projeto (HTTP, PostgreSQL e Redis)', () => {
  let app: INestApplication<App>;
  let db: AppDatabase;
  let server: App;
  const [owner, lead, guest, outsider] = Array.from({ length: 4 }, () =>
    randomUUID(),
  );
  const people = [owner, lead, guest, outsider];
  const input = { name: 'Site novo', color_hex: '#f97316' };
  const body_json = {
    type: 'doc',
    content: [
      { type: 'paragraph', content: [{ type: 'text', text: 'Briefing' }] },
    ],
  };

  const as = (id: string) => ({
    Authorization: `Bearer ${app.get(JwtService).sign({ sub: id })}`,
  });
  const create = (data: object, id = owner) =>
    request(server).post('/projects').set(as(id)).send(data);
  const createTag = (name: string, id = owner) =>
    request(server)
      .post('/users/me/tags')
      .set(as(id))
      .send({ name, color_hex: '#00b8c4' });
  const listOf = async (id: string) => {
    const res = await request(server).get('/projects').set(as(id)).expect(200);
    return res.body as ProjectWithTaskCounts[];
  };

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
    server = app.getHttpServer();
    db = app.get(DrizzleService).db;
    await db.insert(user).values(
      people.map((id) => ({
        id,
        first_name: 'Teste',
        last_name: 'API',
        email: `${id}@example.test`,
        position: 'Dev',
        color_hex: '#123456',
        password_hash: 'test',
      })),
    );
  });

  beforeEach(async () => {
    await db.delete(projects).where(inArray(projects.owner_id, people));
    await db.delete(userTags).where(inArray(userTags.user_id, people));
    await app
      .get(RedisService)
      .client.del(...people.map((id) => `projects:v4:user:${id}`));
  });

  afterAll(async () => {
    try {
      await db.delete(user).where(inArray(user.id, people));
      await app
        .get(RedisService)
        .client.del(...people.map((id) => `projects:v4:user:${id}`));
    } finally {
      await app.close();
    }
  });

  it('exige autenticação em todas as rotas novas', async () => {
    await request(server).post('/projects').send(input).expect(401);
    await request(server).get('/users').expect(401);
    await request(server).get('/users/me/tags').expect(401);
    await request(server)
      .post('/users/me/tags')
      .send({ name: 'UI', color_hex: '#00b8c4' })
      .expect(401);
  });

  it('lista as contas só com os campos públicos', async () => {
    const res = await request(server).get('/users').set(as(owner)).expect(200);
    const found = (res.body as ProjectMember[]).find(({ id }) => id === lead);
    expect(found).toEqual({
      id: lead,
      first_name: 'Teste',
      last_name: 'API',
      initials: 'TA',
      position: 'Dev',
      color_hex: '#123456',
      avatar_url: null,
    });
  });

  it('mantém um catálogo de tags por usuário, em ordem alfabética', async () => {
    await createTag('Frontend').expect(201);
    const backend = await createTag('  Backend  ').expect(201);
    expect(backend.body).toEqual({
      id: (backend.body as UserTag).id,
      name: 'Backend',
      color_hex: '#00b8c4',
    });
    await createTag('Backend', outsider).expect(201);
    const mine = await request(server)
      .get('/users/me/tags')
      .set(as(owner))
      .expect(200);
    expect((mine.body as UserTag[]).map(({ name }) => name)).toEqual([
      'Backend',
      'Frontend',
    ]);
    await createTag('  ').expect(400);
    await createTag('a'.repeat(81)).expect(400);
    await request(server)
      .post('/users/me/tags')
      .set(as(owner))
      .send({ name: 'X', color_hex: 'red' })
      .expect(400);
  });

  it('recusa tag repetida, mesmo em criações simultâneas', async () => {
    const results = await Promise.all([createTag('UI'), createTag(' ui ')]);
    expect(results.map(({ status }) => status).sort()).toEqual([201, 409]);
  });

  it('cria o projeto completo e o mostra a todos os membros', async () => {
    const [ui, api] = await Promise.all([createTag('UI'), createTag('API')]);
    const tags = [api.body, ui.body] as UserTag[];
    // Deixa as listas em cache para provar que a criação as apaga.
    await Promise.all([owner, lead, guest].map(listOf));

    const res = await create({
      ...input,
      description: 'Resumo curto',
      status: 'planned',
      due_at: '2027-03-10T15:00:00.000Z',
      lead_id: lead,
      member_ids: [guest],
      tag_ids: tags.map(({ id }) => id),
      body_json,
    }).expect(201);
    const project = res.body as ProjectWithTaskCounts;

    expect(project).toMatchObject({
      ...input,
      description: 'Resumo curto',
      status: 'planned',
      owner_id: owner,
      lead_id: lead,
      tasks_total: 0,
      tasks_done: 0,
      tags,
    });
    expect(new Date(project.due_at).toISOString()).toBe(
      '2027-03-10T15:00:00.000Z',
    );
    for (const id of [owner, lead, guest]) {
      expect(await listOf(id)).toEqual([project]);
    }
    expect(await listOf(outsider)).toEqual([]);

    const members = await request(server)
      .get(`/projects/${project.id}/members`)
      .set(as(lead))
      .expect(200);
    expect(
      (members.body as ProjectMember[]).map(({ id }) => id).sort(),
    ).toEqual([owner, lead, guest].sort());
    const comments = await request(server)
      .get(`/projects/${project.id}/comments`)
      .set(as(guest))
      .expect(200);
    expect(comments.body as ProjectComment[]).toMatchObject([
      { body_json, parent_comment_id: null, author: { id: owner } },
    ]);
  });

  it('com só nome e cor, usa backlog, 30 dias de prazo e nenhum comentário', async () => {
    const res = await create(input).expect(201);
    const project = res.body as ProjectWithTaskCounts;
    expect(project).toMatchObject({
      description: '',
      icon: null,
      status: 'backlog',
      lead_id: null,
      tags: [],
    });
    const days =
      (Date.parse(project.due_at) - Date.parse(project.created_at)) / DAY_MS;
    expect(Math.round(days)).toBe(30);
    await request(server)
      .get(`/projects/${project.id}/comments`)
      .set(as(owner))
      .expect(200, []);
  });

  it('grava o ícone na criação, troca pelo PATCH e atualiza a lista dos membros', async () => {
    const patch = (projectId: string, changes: object) =>
      request(server)
        .patch('/projects')
        .set(as(guest))
        .send({ projectId, ...changes });
    const res = await create({
      ...input,
      icon: 'rocket',
      member_ids: [guest],
    }).expect(201);
    const { id, icon } = res.body as ProjectWithTaskCounts;
    expect(icon).toBe('rocket');
    // Deixa as listas em cache para provar que a edição as apaga.
    await Promise.all([owner, guest].map(listOf));

    await patch(id, { icon: 'house', color_hex: '#5b63cc' }).expect(200);
    for (const person of [owner, guest]) {
      expect(await listOf(person)).toMatchObject([
        { id, icon: 'house', color_hex: '#5b63cc' },
      ]);
    }
    await patch(id, { color_hex: 'red' }).expect(400);
    await patch(id, { icon: null }).expect(200);
    expect(await listOf(owner)).toMatchObject([
      { id, icon: null, color_hex: '#5b63cc' },
    ]);
  });

  it('lista os projetos na ordem em que foram criados', async () => {
    const names = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    for (const name of names) await create({ ...input, name }).expect(201);
    expect((await listOf(owner)).map(({ name }) => name)).toEqual(names);
  });

  it('recusa pessoa inexistente, tag de outro usuário e dono escolhido na entrada', async () => {
    const foreign = await createTag('Alheia', outsider).expect(201);
    for (const invalid of [
      { lead_id: randomUUID() },
      { member_ids: [randomUUID()] },
      { tag_ids: [(foreign.body as UserTag).id] },
      { tag_ids: [randomUUID()] },
      { owner_id: outsider },
    ]) {
      await create({ ...input, ...invalid }).expect(400);
    }
    expect(await listOf(owner)).toEqual([]);
  });

  it('não deixa projeto pela metade quando a gravação falha', async () => {
    const attempt = app.get(ProjectsRepository).create({
      ...input,
      description: '',
      owner_id: owner,
      member_ids: [owner],
      tag_ids: [randomUUID()],
      body_json: null,
    });
    await expect(attempt).rejects.toThrow();
    const saved = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.owner_id, owner));
    expect(saved).toEqual([]);
  });
});
