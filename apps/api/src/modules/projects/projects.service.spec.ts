import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { RichTextDoc } from '@taskflow/contracts';
import { CacheService } from '@/redis/cache.service';
import { FilesService } from '@/modules/files/files.service';
import { UserTagsService } from '@/modules/user-tags/user-tags.service';
import { UsersService } from '@/modules/users/users.service';
import { ProjectsRepository } from './projects.repository';
import { ProjectsService } from './projects.service';

const input = { name: 'Site novo', color_hex: '#f97316' };
const text: RichTextDoc = {
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Oi' }] }],
};
const onlyDivider: RichTextDoc = {
  type: 'doc',
  content: [{ type: 'horizontalRule' }],
};

describe('ProjectsService.create', () => {
  let service: ProjectsService;
  const repository = { create: jest.fn() };
  const cache = { invalidate: jest.fn() };
  const users = { allExist: jest.fn() };
  const userTags = { ownsAll: jest.fn() };

  beforeEach(async () => {
    jest.resetAllMocks();
    repository.create.mockResolvedValue({ id: 'projeto' });
    users.allExist.mockResolvedValue(true);
    userTags.ownsAll.mockResolvedValue(true);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectsService,
        { provide: ProjectsRepository, useValue: repository },
        { provide: CacheService, useValue: cache },
        { provide: UsersService, useValue: users },
        { provide: UserTagsService, useValue: userTags },
        { provide: FilesService, useValue: {} },
      ],
    }).compile();
    service = module.get(ProjectsService);
  });

  it('grava dono, líder e convidados como membros, sem repetir ninguém', async () => {
    await service.create('dono', {
      ...input,
      lead_id: 'lider',
      member_ids: ['ana', 'lider', 'dono'],
    });
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        owner_id: 'dono',
        lead_id: 'lider',
        member_ids: ['dono', 'lider', 'ana'],
      }),
    );
  });

  it('com só nome e cor, o dono é o único membro e o resumo fica vazio', async () => {
    await service.create('dono', input);
    expect(repository.create).toHaveBeenCalledWith({
      ...input,
      description: '',
      owner_id: 'dono',
      member_ids: ['dono'],
      tag_ids: [],
      body_json: null,
    });
  });

  it.each([
    ['texto', text, text],
    ['só um divisor', onlyDivider, null],
    ['nada', null, null],
  ])('corpo com %s', async (_case, body_json, saved) => {
    await service.create('dono', { ...input, body_json });
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({ body_json: saved }),
    );
  });

  it('recusa pessoa inexistente sem gravar nada', async () => {
    users.allExist.mockResolvedValue(false);
    await expect(
      service.create('dono', { ...input, lead_id: 'fantasma' }),
    ).rejects.toThrow(BadRequestException);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('recusa tag de outro usuário sem gravar nada', async () => {
    userTags.ownsAll.mockResolvedValue(false);
    await expect(
      service.create('dono', { ...input, tag_ids: ['alheia'] }),
    ).rejects.toThrow(BadRequestException);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('apaga o cache da lista de cada membro', async () => {
    await service.create('dono', { ...input, member_ids: ['ana'] });
    expect(cache.invalidate).toHaveBeenCalledWith(
      'projects:v4:user:dono',
      'projects:v4:user:ana',
    );
  });
});
