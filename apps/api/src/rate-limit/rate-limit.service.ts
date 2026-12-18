import { Injectable } from '@nestjs/common';
import { RateLimiterMemory, RateLimiterRedis } from 'rate-limiter-flexible';
import { RedisService } from '../redis/redis.service';
import { LocalBlockCache } from './local-block-cache';
import {
  RATE_LIMIT_POLICIES,
  RateLimitPolicy,
  RateLimitPolicyName,
} from './rate-limit.policies';
import { TooManyAttemptsException } from './too-many-attempts.exception';

/**
 * Contador de tentativas por chave (ex.: IP, e-mail+IP).
 *
 * Fluxo de uso:
 *   1. assertNotBlocked → antes de processar a requisição
 *   2. registerAttempt  → a cada tentativa que deve contar (ex.: senha errada)
 *   3. reset            → quando a tentativa dá certo (ex.: login ok)
 */
@Injectable()
export class RateLimitService {
  private readonly limiters = {} as Record<
    RateLimitPolicyName,
    RateLimiterRedis
  >;
  private readonly localBlocks = new LocalBlockCache();

  constructor(redisService: RedisService) {
    for (const name of Object.keys(
      RATE_LIMIT_POLICIES,
    ) as RateLimitPolicyName[]) {
      this.limiters[name] = createLimiter(
        redisService,
        name,
        RATE_LIMIT_POLICIES[name],
      );
    }
  }

  async assertNotBlocked(policy: RateLimitPolicyName, key: string) {
    const cacheKey = `${policy}:${key}`;

    const localMs = this.localBlocks.remainingMs(cacheKey);
    if (localMs > 0) throw new TooManyAttemptsException(localMs);

    const res = await this.limiters[policy].get(key);
    if (res && res.consumedPoints >= RATE_LIMIT_POLICIES[policy].maxAttempts) {
      this.rejectAsBlocked(cacheKey, res.msBeforeNext);
    }
  }

  /** Conta uma tentativa. Se atingir o limite, bloqueia a chave e lança 429. */
  async registerAttempt(policy: RateLimitPolicyName, key: string) {
    const { maxAttempts, blockSeconds } = RATE_LIMIT_POLICIES[policy];
    const limiter = this.limiters[policy];

    const res = await limiter.penalty(key);
    if (res.consumedPoints < maxAttempts) return;

    // Bloqueio explícito: o TTL da chave passa a ser exatamente blockSeconds
    // (e não o que sobrava da janela). Quando expira, o contador some junto.
    await limiter.block(key, blockSeconds);
    this.rejectAsBlocked(`${policy}:${key}`, blockSeconds * 1000);
  }

  async reset(policy: RateLimitPolicyName, key: string) {
    await this.limiters[policy].delete(key);
  }

  private rejectAsBlocked(cacheKey: string, msBeforeNext: number): never {
    this.localBlocks.add(cacheKey, msBeforeNext);
    throw new TooManyAttemptsException(msBeforeNext);
  }
}

function createLimiter(
  redisService: RedisService,
  name: RateLimitPolicyName,
  policy: RateLimitPolicy,
): RateLimiterRedis {
  const keyPrefix = `rl:${name}`;

  return new RateLimiterRedis({
    storeClient: redisService.client,
    keyPrefix,
    points: policy.maxAttempts,
    duration: policy.windowSeconds,
    // Redis fora do ar: não trava o login esperando reconexão…
    rejectIfRedisNotReady: true,
    // …e cai para um contador em memória (por instância) em vez de liberar geral.
    insuranceLimiter: new RateLimiterMemory({
      keyPrefix,
      points: policy.maxAttempts,
      duration: policy.windowSeconds,
    }),
  });
}
