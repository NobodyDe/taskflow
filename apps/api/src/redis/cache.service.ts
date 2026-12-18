import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from './redis.service';

/**
 * Cache-aside genérico sobre o Redis.
 *
 * O cache é uma otimização, nunca a fonte da verdade: se o Redis cair,
 * tudo continua funcionando direto no banco (só fica mais lento).
 */
@Injectable()
export class CacheService {
  private readonly logger = new Logger(CacheService.name);

  constructor(private readonly redis: RedisService) {}

  /** Devolve o valor em cache; se não existir, executa `loader`, guarda o resultado e o devolve. */
  async getOrSet<T>(
    key: string,
    ttlSeconds: number,
    loader: () => Promise<T>,
  ): Promise<T> {
    const cached = await this.read<T>(key);
    if (cached !== null) return cached;

    const fresh = await loader();
    await this.write(key, fresh, ttlSeconds);
    return fresh;
  }

  /** Apaga as chaves; a próxima leitura recarrega do banco. */
  async invalidate(...keys: string[]): Promise<void> {
    if (keys.length === 0) return;

    try {
      await this.redis.client.del(...keys);
    } catch (err) {
      // Sem como apagar: o dado pode ficar velho até o TTL expirar.
      this.logger.error(`Falha ao invalidar ${keys.join(', ')}: ${err}`);
    }
  }

  private async read<T>(key: string): Promise<T | null> {
    try {
      const raw = await this.redis.client.get(key);
      return raw === null ? null : (JSON.parse(raw) as T);
    } catch (err) {
      this.logger.warn(`Cache indisponível na leitura de ${key}: ${err}`);
      return null;
    }
  }

  private async write(key: string, value: unknown, ttlSeconds: number) {
    try {
      await this.redis.client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch (err) {
      this.logger.warn(`Cache indisponível na escrita de ${key}: ${err}`);
    }
  }
}
