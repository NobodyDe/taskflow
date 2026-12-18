import { CacheService } from './cache.service';
import { RedisService } from './redis.service';

/** Imita só os 3 comandos que o CacheService usa. */
function fakeRedis() {
  const store = new Map<string, string>();
  return {
    store,
    get: jest.fn((key: string) => Promise.resolve(store.get(key) ?? null)),
    set: jest.fn((key: string, value: string) => {
      store.set(key, value);
      return Promise.resolve('OK');
    }),
    del: jest.fn((...keys: string[]) => {
      keys.forEach((k) => store.delete(k));
      return Promise.resolve(keys.length);
    }),
  };
}

function downRedis() {
  const fail = jest.fn().mockRejectedValue(new Error('Connection is closed'));
  return { get: fail, set: fail, del: fail };
}

const serviceWith = (client: object) =>
  new CacheService({ client } as unknown as RedisService);

describe('CacheService', () => {
  it('chama o loader só na primeira vez; depois serve do cache', async () => {
    const cache = serviceWith(fakeRedis());
    const loader = jest.fn().mockResolvedValue([{ id: 'p1' }]);

    await cache.getOrSet('k', 60, loader);
    const second = await cache.getOrSet('k', 60, loader);

    expect(second).toEqual([{ id: 'p1' }]);
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('grava com TTL em segundos', async () => {
    const redis = fakeRedis();
    await serviceWith(redis).getOrSet('k', 600, () => Promise.resolve('v'));

    expect(redis.set).toHaveBeenCalledWith('k', '"v"', 'EX', 600);
  });

  it('invalidate força recarregar do loader', async () => {
    const cache = serviceWith(fakeRedis());
    const loader = jest.fn().mockResolvedValue('v');

    await cache.getOrSet('k', 60, loader);
    await cache.invalidate('k');
    await cache.getOrSet('k', 60, loader);

    expect(loader).toHaveBeenCalledTimes(2);
  });

  it('invalidate sem chaves não chama o Redis', async () => {
    const redis = fakeRedis();
    await serviceWith(redis).invalidate();

    expect(redis.del).not.toHaveBeenCalled();
  });

  it('com o Redis fora do ar, cai direto no loader sem lançar erro', async () => {
    const cache = serviceWith(downRedis());

    const loader = jest.fn().mockResolvedValue('db');

    await expect(cache.getOrSet('k', 60, loader)).resolves.toBe('db');
    await expect(cache.invalidate('k')).resolves.toBeUndefined();
  });
});
