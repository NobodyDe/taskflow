import { ConfigService } from '@nestjs/config';
import { S3CompatibleStorageService } from './s3-compatible-storage.service';

// Assinar é um cálculo local: nenhum destes testes acessa a rede.
describe('S3CompatibleStorageService', () => {
  const original = { ...process.env };
  const createStorage = (changes: object = {}) =>
    new S3CompatibleStorageService(
      new ConfigService({
        PUBLIC_STORAGE_BUCKET: 'bucket-teste',
        STORAGE_ENDPOINT: 'https://conta.exemplo.com',
        STORAGE_ACCESS_KEY: 'chave',
        STORAGE_SECRET_KEY: 'segredo',
        ...changes,
      }),
    );

  beforeEach(() => {
    process.env.CDN_PUBLIC_URL = 'https://cdn.exemplo.com';
  });
  afterEach(() => {
    process.env = { ...original };
  });

  it('assina o tipo e o tamanho do upload, sem exigir checksum do navegador', async () => {
    const url = new URL(
      await createStorage().createPresignedUploadUrl({
        key: 'uploads/abc',
        mimeType: 'image/png',
        sizeBytes: 10,
        expiresInSeconds: 300,
      }),
    );
    expect(url.href).toContain('bucket-teste');
    expect(url.pathname).toContain('uploads/abc');
    expect(url.searchParams.get('x-id')).toBe('PutObject');
    expect(url.searchParams.get('X-Amz-Expires')).toBe('300');
    expect(url.searchParams.get('X-Amz-SignedHeaders')).toBe(
      'content-length;content-type;host',
    );
    expect(url.search).not.toContain('checksum');
  });

  it('assina o download com o prazo pedido', async () => {
    const url = new URL(
      await createStorage().createPresignedDownloadUrl('docs/abc', 60),
    );
    expect(url.pathname).toContain('docs/abc');
    expect(url.searchParams.get('x-id')).toBe('GetObject');
    expect(url.searchParams.get('X-Amz-Expires')).toBe('60');
  });

  it('não sobe sem um domínio público configurado', () => {
    process.env.CDN_PUBLIC_URL = '';
    process.env.DEV_CDN_PUBLIC_URL = '';
    expect(() => createStorage()).toThrow('CDN_PUBLIC_URL');
  });

  it.each([
    'PUBLIC_STORAGE_BUCKET',
    'STORAGE_ENDPOINT',
    'STORAGE_ACCESS_KEY',
    'STORAGE_SECRET_KEY',
  ])('não sobe com %s vazia, como vem no .env.example', (name) => {
    expect(() => createStorage({ [name]: '' })).toThrow(name);
  });
});
