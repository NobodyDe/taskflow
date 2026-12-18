import Redis from 'ioredis';
import { RedisService } from '../redis/redis.service';
import { RateLimitService } from './rate-limit.service';
import { TooManyAttemptsException } from './too-many-attempts.exception';

describe('RateLimitService', () => {
  let redis: Redis;
  let service: RateLimitService;

  beforeEach(() => {
    // lazyConnect: o client nunca conecta, então o service usa o limiter em memória
    // (o mesmo caminho de quando o Redis cai em produção). Teste roda sem Docker.
    redis = new Redis({ lazyConnect: true, enableOfflineQueue: false });
    service = new RateLimitService({ client: redis } as RedisService);
  });

  afterEach(() => redis.disconnect());

  const failLogin = (key: string, times: number) =>
    Array.from({ length: times }).reduce<Promise<void>>(
      (prev) => prev.then(() => service.registerAttempt('login', key)),
      Promise.resolve(),
    );

  it('permite até 4 tentativas erradas sem bloquear', async () => {
    await failLogin('a@a.com:1.1.1.1', 4);

    await expect(
      service.assertNotBlocked('login', 'a@a.com:1.1.1.1'),
    ).resolves.toBeUndefined();
  });

  it('bloqueia na 5ª tentativa errada por ~60s', async () => {
    await failLogin('b@b.com:1.1.1.1', 4);

    const fifth = service.registerAttempt('login', 'b@b.com:1.1.1.1');
    await expect(fifth).rejects.toBeInstanceOf(TooManyAttemptsException);
    await expect(fifth).rejects.toMatchObject({
      response: { retryAfterSeconds: 60 },
    });

    await expect(
      service.assertNotBlocked('login', 'b@b.com:1.1.1.1'),
    ).rejects.toBeInstanceOf(TooManyAttemptsException);
  });

  it('não afeta outras chaves (mesmo e-mail em outro IP)', async () => {
    await failLogin('c@c.com:1.1.1.1', 4);
    await expect(
      service.registerAttempt('login', 'c@c.com:1.1.1.1'),
    ).rejects.toBeInstanceOf(TooManyAttemptsException);

    await expect(
      service.assertNotBlocked('login', 'c@c.com:2.2.2.2'),
    ).resolves.toBeUndefined();
  });

  it('reset zera as tentativas', async () => {
    await failLogin('d@d.com:1.1.1.1', 4);
    await service.reset('login', 'd@d.com:1.1.1.1');

    // depois do reset, mais 4 erros ainda não bloqueiam
    await failLogin('d@d.com:1.1.1.1', 4);
    await expect(
      service.assertNotBlocked('login', 'd@d.com:1.1.1.1'),
    ).resolves.toBeUndefined();
  });
});
