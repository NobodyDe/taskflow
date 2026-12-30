import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import {
  MAX_IMAGE_BYTES,
  type ProjectActivityItem,
  type ProjectComment,
  type ProjectMember,
  type ProjectWithTaskCounts,
  type TaskComment,
  type TaskDetails,
  type UploadTicket,
} from '@taskflow/contracts';
import * as bcrypt from 'bcrypt';
import cookieParser from 'cookie-parser';
import { inArray } from 'drizzle-orm';
import sharp from 'sharp';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '@/app.module';
import { DrizzleService, type AppDatabase } from '@/db/drizzle.provider';
import { projects, storedFiles, user } from '@/db/schema';
import { RedisService } from '@/redis/redis.service';
import { publicFileUrl } from '@/storage/public-file-url';
import {
  type PresignedUpload,
  StorageService,
  type StoredObject,
} from '@/storage/storage.service';

// No lugar do R2: guarda os objetos na memória e nunca acessa a rede.
class MemoryStorage extends StorageService {
  readonly objects = new Map<string, Buffer>();

  createPresignedUploadUrl({ key }: PresignedUpload) {
    return Promise.resolve(`memory://${key}`);
  }
  createPresignedDownloadUrl(key: string) {
    return Promise.resolve(`memory://${key}`);
  }
  getObjectSize(key: string) {
    return Promise.resolve(this.objects.get(key)?.length ?? null);
  }
  getObject(key: string) {
    return Promise.resolve(this.objects.get(key) ?? Buffer.alloc(0));
  }
  putObject({ key, body }: StoredObject) {
    this.objects.set(key, body);
    return Promise.resolve();
  }
  deleteObject(key: string) {
    this.objects.delete(key);
    return Promise.resolve();
  }
}

describe('Fotos de perfil e de projeto (HTTP, PostgreSQL e Redis)', () => {
  let app: INestApplication<App>;
  let db: AppDatabase;
  let server: App;
  let png: Buffer;
  const storage = new MemoryStorage();
  const [owner, member, outsider] = Array.from({ length: 3 }, (): string =>
    randomUUID(),
  );
  const people: string[] = [owner, member, outsider];
  const cacheKeys = people.map((id) => `projects:v4:user:${id}`);
  const password = 'senha123';
  const body_json = {
    type: 'doc',
    content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Oi' }] }],
  };

  const as = (id: string) => ({
    Authorization: `Bearer ${app.get(JwtService).sign({ sub: id })}`,
  });
  const read = async <T>(path: string, id = owner) =>
    (await request(server).get(path).set(as(id)).expect(200)).body as T;
  const askUpload = (data: object = {}, id = owner) =>
    request(server)
      .post('/files/uploads')
      .set(as(id))
      .send({
        original_name: 'foto.png',
        mime_type: 'image/png',
        size_bytes: png.length,
        ...data,
      });
  /** Faz as duas primeiras etapas, no papel do navegador. */
  const upload = async (id = owner, content = png) => {
    const res = await askUpload({}, id).expect(201);
    const { file_id, upload_url } = res.body as UploadTicket;
    storage.objects.set(upload_url.replace('memory://', ''), content);
    return file_id;
  };
  const put = (path: string, file_id: string, id = owner) =>
    request(server).put(path).set(as(id)).send({ file_id });
  const setAvatar = async () => {
    const res = await put('/users/me/avatar', await upload()).expect(200);
    return (res.body as { avatar_url: string }).avatar_url;
  };
  const myAvatar = async () =>
    (await read<{ avatar_url: string | null }>('/users/me')).avatar_url;
  const storedUrls = () => [...storage.objects.keys()].map(publicFileUrl);
  const createProject = async () => {
    const res = await request(server)
      .post('/projects')
      .set(as(owner))
      .send({ name: 'Site', color_hex: '#f97316', member_ids: [member] })
      .expect(201);
    return res.body as ProjectWithTaskCounts;
  };

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(StorageService)
      .useValue(storage)
      .compile();
    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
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
    png = await sharp({
      create: { width: 20, height: 20, channels: 3, background: '#f97316' },
    })
      .png()
      .toBuffer();
    const password_hash = await bcrypt.hash(password, 4);
    await db.insert(user).values(
      people.map((id) => ({
        id,
        first_name: 'Teste',
        last_name: 'API',
        email: `${id}@example.test`,
        position: 'Dev',
        color_hex: '#123456',
        password_hash,
      })),
    );
  });

  beforeEach(async () => {
    await db.delete(projects).where(inArray(projects.owner_id, people));
    await db.delete(storedFiles).where(inArray(storedFiles.owner_id, people));
    storage.objects.clear();
    await app.get(RedisService).client.del(...cacheKeys);
  });

  afterAll(async () => {
    try {
      await db.delete(projects).where(inArray(projects.owner_id, people));
      await db.delete(storedFiles).where(inArray(storedFiles.owner_id, people));
      await db.delete(user).where(inArray(user.id, people));
      await app.get(RedisService).client.del(...cacheKeys);
    } finally {
      await app.close();
    }
  });

  it('exige autenticação em todas as rotas', async () => {
    const image = `/projects/${randomUUID()}/image`;
    await request(server).post('/files/uploads').send({}).expect(401);
    await request(server).put('/users/me/avatar').send({}).expect(401);
    await request(server).delete('/users/me/avatar').expect(401);
    await request(server).put(image).send({}).expect(401);
    await request(server).delete(image).expect(401);
  });

  it('recusa entradas inválidas', async () => {
    for (const invalid of [
      { mime_type: 'application/pdf' },
      { mime_type: 'image/heic' },
      { size_bytes: MAX_IMAGE_BYTES + 1 },
      { size_bytes: 0 },
      { original_name: '' },
      { owner_id: outsider },
    ]) {
      await askUpload(invalid).expect(400);
    }
    await askUpload({ size_bytes: MAX_IMAGE_BYTES }).expect(201);
    await put('/users/me/avatar', 'invalido').expect(400);
  });

  it('mostra a foto de perfil em todos os lugares onde a pessoa aparece', async () => {
    const project = await createProject();
    const base = `/projects/${project.id}`;
    const task = await request(server)
      .post(`${base}/tasks`)
      .set(as(owner))
      .send({ title: 'Tarefa', assigned_to: owner })
      .expect(201);
    const taskUrl = `${base}/tasks/${(task.body as TaskDetails).id}`;
    for (const path of [`${base}/comments`, `${taskUrl}/comments`]) {
      const created = await request(server)
        .post(path)
        .set(as(owner))
        .send({ body_json })
        .expect(201);
      expect((created.body as TaskComment).author.avatar_url).toBeNull();
    }

    const avatar_url = await setAvatar();
    expect(storedUrls()).toEqual([avatar_url]);
    expect(avatar_url).toMatch(/\/avatars\/[0-9a-f-]{36}\.webp$/);
    expect(await myAvatar()).toBe(avatar_url);

    const isOwner = ({ id }: ProjectMember) => id === owner;
    const [users, members, tasks, details, taskComments, comments, activity] =
      await Promise.all([
        read<ProjectMember[]>('/users'),
        read<ProjectMember[]>(`${base}/members`),
        read<TaskDetails[]>(`${base}/tasks`),
        read<TaskDetails>(taskUrl),
        read<TaskComment[]>(`${taskUrl}/comments`),
        read<ProjectComment[]>(`${base}/comments`),
        read<ProjectActivityItem[]>(`${base}/activity`),
      ]);
    expect(activity.map(({ type }) => type).sort()).toEqual([
      'project_comment',
      'task_comment',
      'task_created',
    ]);
    const appearances = [
      users.find(isOwner),
      members.find(isOwner),
      tasks[0].assignee,
      details.assignee,
      taskComments[0].author,
      comments[0].author,
      ...activity.map(({ actor }) => actor),
    ];
    for (const person of appearances) {
      expect(person).toEqual({
        id: owner,
        first_name: 'Teste',
        last_name: 'API',
        initials: 'TA',
        position: 'Dev',
        color_hex: '#123456',
        avatar_url,
      });
    }
    expect(members.find(({ id }) => id === member)?.avatar_url).toBeNull();
  });

  it('GET /users/me não expõe a senha nem o vínculo interno', async () => {
    expect(Object.keys(await read<object>('/users/me')).sort()).toEqual([
      'avatar_url',
      'color_hex',
      'created_at',
      'email',
      'first_name',
      'id',
      'last_name',
      'position',
      'updated_at',
    ]);
  });

  it('trocar ou remover a foto apaga a anterior', async () => {
    const first = await setAvatar();
    const second = await setAvatar();
    expect(second).not.toBe(first);
    expect(storedUrls()).toEqual([second]);
    expect(await myAvatar()).toBe(second);

    const remove = () =>
      request(server).delete('/users/me/avatar').set(as(owner)).expect(204);
    await remove();
    expect(await myAvatar()).toBeNull();
    expect(storedUrls()).toEqual([]);
    const rows = await db
      .select()
      .from(storedFiles)
      .where(inArray(storedFiles.owner_id, people));
    expect(rows).toEqual([]);
    await remove();
  });

  it('trocas simultâneas deixam só uma foto guardada', async () => {
    const files = [await upload(), await upload(), await upload()];
    await Promise.all(
      files.map((id) => put('/users/me/avatar', id).expect(200)),
    );
    expect(storedUrls()).toEqual([await myAvatar()]);
  });

  it('um arquivo que não é imagem não derruba a foto atual', async () => {
    const current = await setAvatar();
    const fake = await upload(owner, Buffer.from('sou um texto'));
    await put('/users/me/avatar', fake).expect(400);
    expect(await myAvatar()).toBe(current);
    expect(storedUrls()).toEqual([current]);
  });

  it('só confirma o próprio envio, e uma vez só', async () => {
    const mine = await upload();
    await put('/users/me/avatar', mine, outsider).expect(404);
    await put('/users/me/avatar', mine).expect(200);
    await put('/users/me/avatar', mine).expect(404);
    await put('/users/me/avatar', randomUUID()).expect(404);
    expect(await myAvatar()).not.toBeNull();
  });

  it('qualquer membro troca a foto do projeto, e todos veem na hora', async () => {
    const project = await createProject();
    expect(project).toMatchObject({ image_url: null });
    expect(project).not.toHaveProperty('image_file_id');
    const image = `/projects/${project.id}/image`;
    const imagesOf = async (id: string) =>
      (await read<ProjectWithTaskCounts[]>('/projects', id)).map(
        ({ image_url }) => image_url,
      );
    // Deixa as listas em cache para provar que a troca as apaga.
    await Promise.all([owner, member].map(imagesOf));

    await put(image, await upload(outsider), outsider).expect(403);
    const res = await put(image, await upload(member), member).expect(200);
    const { image_url } = res.body as { image_url: string };
    expect(image_url).toMatch(/\/projects\/[0-9a-f-]{36}\.webp$/);
    expect(await imagesOf(owner)).toEqual([image_url]);
    expect(await imagesOf(member)).toEqual([image_url]);

    const edited = await request(server)
      .patch('/projects')
      .set(as(owner))
      .send({ projectId: project.id, name: 'Novo nome' })
      .expect(200);
    expect(edited.body).toMatchObject({ name: 'Novo nome' });
    expect(edited.body).not.toHaveProperty('image_file_id');

    await request(server).delete(image).set(as(outsider)).expect(403);
    await request(server).delete(image).set(as(owner)).expect(204);
    expect(await imagesOf(member)).toEqual([null]);
    expect(storedUrls()).not.toContain(image_url);
  });

  it('o token de login não carrega a foto', async () => {
    await setAvatar();
    const res = await request(server)
      .post('/auth/login')
      .send({ email: `${owner}@example.test`, password })
      .expect(201);
    const refreshed = await request(server)
      .post('/auth/refresh')
      .set('Cookie', res.get('Set-Cookie') ?? [])
      .expect(201);
    for (const { headers } of [res, refreshed]) {
      const cookies = (headers['set-cookie'] as unknown as string[]).join(';');
      const token = /access_token=([^;]+)/.exec(cookies)?.[1] ?? '';
      const payload = app.get(JwtService).decode<object>(token);
      expect(payload).toHaveProperty('first_name', 'Teste');
      expect(JSON.stringify(payload)).not.toContain('avatar');
    }
  });
});
