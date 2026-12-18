import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

/**
 * Conexão única com o Redis, compartilhada pela aplicação inteira
 * (rate limit hoje; cache, filas, sessões amanhã).
 */
@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  readonly client: Redis;

  constructor(config: ConfigService) {
    // enableOfflineQueue: false → com o Redis fora, o comando falha na hora em vez de
    // ficar na fila esperando reconexão (o que travaria a requisição HTTP).
    this.client = new Redis(config.getOrThrow<string>('REDIS_URL'), {
      enableOfflineQueue: false,
    });

    // Sem um listener de 'error', o ioredis loga "Unhandled error event" a cada tentativa de reconexão.
    this.client.on('error', (err) =>
      this.logger.error(`Redis indisponível: ${err.message}`),
    );
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.quit();
    this.logger.log('Conexão Redis encerrada');
  }
}
