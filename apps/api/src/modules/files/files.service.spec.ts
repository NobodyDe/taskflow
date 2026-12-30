import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { MAX_IMAGE_BYTES } from '@taskflow/contracts';
import sharp from 'sharp';
import { StorageService } from '@/storage/storage.service';
import { FilesRepository } from './files.repository';
import { FilesService } from './files.service';

const UUID = '[0-9a-f-]{36}';
const DAY_MS = 24 * 60 * 60 * 1000;

describe('FilesService', () => {
  let service: FilesService;
  let png: Buffer;
  const repository = {
    create: jest.fn(),
    findPending: jest.fn(),
    activate: jest.fn(),
    findKey: jest.fn(),
    delete: jest.fn(),
    deletePending: jest.fn(),
    deletePendingBefore: jest.fn(),
  };
  const storage = {
    createPresignedUploadUrl: jest.fn(),
    getObjectSize: jest.fn(),
    getObject: jest.fn(),
    putObject: jest.fn(),
    deleteObject: jest.fn(),
  };

  beforeAll(async () => {
    png = await sharp({
      create: { width: 20, height: 20, channels: 3, background: '#f97316' },
    })
      .png()
      .toBuffer();
  });

  beforeEach(async () => {
    jest.resetAllMocks();
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
    repository.findPending.mockResolvedValue({
      id: 'arquivo',
      object_key: 'uploads/original',
    });
    repository.activate.mockResolvedValue(true);
    repository.findKey.mockResolvedValue('uploads/original');
    storage.getObjectSize.mockResolvedValue(png.length);
    storage.getObject.mockResolvedValue(png);
    const module = await Test.createTestingModule({
      providers: [
        FilesService,
        { provide: FilesRepository, useValue: repository },
        { provide: StorageService, useValue: storage },
      ],
    }).compile();
    service = module.get(FilesService);
  });

  describe('createUpload', () => {
    const input = {
      original_name: 'eu.png',
      mime_type: 'image/png' as const,
      size_bytes: 10,
    };

    it('registra o envio e assina a mesma chave por 5 minutos', async () => {
      repository.create.mockResolvedValue('arquivo');
      storage.createPresignedUploadUrl.mockResolvedValue('https://assinada');

      expect(await service.createUpload('ana', input)).toEqual({
        file_id: 'arquivo',
        upload_url: 'https://assinada',
      });
      const key = expect.stringMatching(`^uploads/${UUID}$`) as string;
      expect(repository.create).toHaveBeenCalledWith({
        ...input,
        owner_id: 'ana',
        object_key: key,
      });
      const [[{ object_key }]] = repository.create.mock.calls as [
        [{ object_key: string }],
      ];
      expect(storage.createPresignedUploadUrl).toHaveBeenCalledWith({
        key: object_key,
        mimeType: 'image/png',
        sizeBytes: 10,
        expiresInSeconds: 300,
      });
    });

    it('apaga os envios abandonados há mais de 1 dia', async () => {
      await service.createUpload('ana', input);
      const [[limit]] = repository.deletePendingBefore.mock.calls as [[Date]];
      expect(Math.abs(Date.now() - DAY_MS - limit.getTime())).toBeLessThan(
        5000,
      );
    });
  });

  describe('publishImage', () => {
    const publish = () => service.publishImage('ana', 'arquivo', 'avatars');

    it('publica o WebP, ativa o registro e apaga o original', async () => {
      const published = await publish();
      expect(published).toEqual({
        id: 'arquivo',
        object_key: expect.stringMatching(`^avatars/${UUID}\\.webp$`) as string,
      });
      const [[object]] = storage.putObject.mock.calls as [[{ body: Buffer }]];
      expect(object).toEqual({
        key: published.object_key,
        body: object.body,
        mimeType: 'image/webp',
        cacheControl: 'public, max-age=31536000, immutable',
      });
      expect((await sharp(object.body).metadata()).format).toBe('webp');
      expect(repository.activate).toHaveBeenCalledWith('arquivo', {
        object_key: published.object_key,
        mime_type: 'image/webp',
        size_bytes: object.body.length,
      });
      expect(storage.deleteObject.mock.calls).toEqual([['uploads/original']]);
    });

    it('responde 404 sem ler o storage quando o envio não está pendente para a pessoa', async () => {
      repository.findPending.mockResolvedValue(undefined);
      await expect(publish()).rejects.toThrow(NotFoundException);
      expect(repository.findPending).toHaveBeenCalledWith('ana', 'arquivo');
      expect(storage.getObjectSize).not.toHaveBeenCalled();
    });

    it.each([
      ['ausente', null],
      ['grande demais', MAX_IMAGE_BYTES + 1],
    ])('recusa arquivo %s sem baixá-lo', async (_case, size) => {
      storage.getObjectSize.mockResolvedValue(size);
      await expect(publish()).rejects.toThrow(BadRequestException);
      expect(storage.getObject).not.toHaveBeenCalled();
    });

    it('descarta na hora o que não é imagem', async () => {
      storage.getObject.mockResolvedValue(Buffer.from('texto'));
      await expect(publish()).rejects.toThrow(BadRequestException);
      expect(storage.putObject).not.toHaveBeenCalled();
      expect(storage.deleteObject.mock.calls).toEqual([['uploads/original']]);
      expect(repository.deletePending).toHaveBeenCalledWith('arquivo');
    });

    it('ao descartar, não toca na foto que outra confirmação já publicou', async () => {
      storage.getObject.mockResolvedValue(Buffer.from('texto'));
      repository.findKey.mockResolvedValue('avatars/publicada.webp');
      await expect(publish()).rejects.toThrow(BadRequestException);
      expect(storage.deleteObject).not.toHaveBeenCalledWith(
        'avatars/publicada.webp',
      );
      expect(repository.delete).not.toHaveBeenCalled();
    });

    it('perdendo a disputa com outra confirmação, apaga o WebP que gravou', async () => {
      repository.activate.mockResolvedValue(false);
      await expect(publish()).rejects.toThrow(NotFoundException);
      const [[{ key }]] = storage.putObject.mock.calls as [[{ key: string }]];
      expect(storage.deleteObject.mock.calls).toEqual([[key]]);
    });

    it('vale mesmo se o original não puder ser apagado', async () => {
      storage.deleteObject.mockRejectedValue(new Error('fora do ar'));
      await expect(publish()).resolves.toMatchObject({ id: 'arquivo' });
    });
  });

  describe('remove', () => {
    it('apaga o objeto e depois o registro', async () => {
      await service.remove('arquivo');
      expect(storage.deleteObject).toHaveBeenCalledWith('uploads/original');
      expect(repository.delete).toHaveBeenCalledWith('arquivo');
    });

    it('se o storage falhar, mantém o registro e não lança', async () => {
      storage.deleteObject.mockRejectedValue(new Error('fora do ar'));
      await expect(service.remove('arquivo')).resolves.toBeUndefined();
      expect(repository.delete).not.toHaveBeenCalled();
    });

    it('ignora arquivo que não existe mais', async () => {
      repository.findKey.mockResolvedValue(undefined);
      await service.remove('arquivo');
      expect(storage.deleteObject).not.toHaveBeenCalled();
    });
  });
});
