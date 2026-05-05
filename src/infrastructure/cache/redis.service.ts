import { Injectable, OnModuleDestroy, Inject } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { Redis } from 'ioredis';
import redisConfig from '../../config/redis.config';

@Injectable()
export class RedisService extends Redis implements OnModuleDestroy {
  constructor(
    @Inject(redisConfig.KEY)
    private config: ConfigType<typeof redisConfig>,
  ) {
    super({
      host: config.host,
      port: config.port,
    });
  }

  onModuleDestroy() {
    this.disconnect();
  }
}
