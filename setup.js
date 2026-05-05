const fs = require('fs');
const path = require('path');

const rootDir = process.cwd();

const dirs = [
    "src/config",
    "src/core/guards",
    "src/core/interceptors",
    "src/core/filters",
    "src/core/decorators",
    "src/core/middlewares",
    "src/core/constants",
    "src/infrastructure/database",
    "src/infrastructure/cache",
    "src/infrastructure/messaging",
    "src/modules/auth",
    "src/modules/users",
    "src/modules/raw-material",
    "src/modules/product-planning",
    "src/modules/production",
    "src/modules/qc",
    "src/modules/costing",
    "src/modules/inventory",
    "src/modules/efficiency",
    "src/modules/analytics",
    "src/common/dto",
    "src/common/enums",
    "src/common/interfaces",
    "src/common/helpers",
    "src/events/producers",
    "src/events/consumers"
];

dirs.forEach(dir => {
    const fullPath = path.join(rootDir, dir);
    if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
    }
});

const files = {
    "src/config/app.config.ts": `import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  port: parseInt(process.env.PORT || '3000', 10),
  env: process.env.NODE_ENV || 'development',
}));
`,
    "src/config/database.config.ts": `import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  url: process.env.DATABASE_URL,
}));
`,
    "src/config/redis.config.ts": `import { registerAs } from '@nestjs/config';

export default registerAs('redis', () => ({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
}));
`,
    "src/infrastructure/database/prisma.service.ts": `import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
`,
    "src/infrastructure/database/prisma.module.ts": `import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
`,
    "src/infrastructure/cache/redis.service.ts": `import { Injectable, OnModuleDestroy, Inject } from '@nestjs/common';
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
`,
    "src/infrastructure/cache/cache.module.ts": `import { Module } from '@nestjs/common';
import { RedisService } from './redis.service';
import { ConfigModule } from '@nestjs/config';
import redisConfig from '../../config/redis.config';

@Module({
  imports: [ConfigModule.forFeature(redisConfig)],
  providers: [RedisService],
  exports: [RedisService],
})
export class CacheModule {}
`,
    "src/infrastructure/messaging/rabbitmq.service.ts": `import { Injectable } from '@nestjs/common';
import { ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';

@Injectable()
export class RabbitMQService {
  private client: ClientProxy;

  constructor() {
    this.client = ClientProxyFactory.create({
      transport: Transport.RMQ,
      options: {
        urls: [process.env.RABBITMQ_URL || 'amqp://localhost:5672'],
        queue: 'main_queue',
        queueOptions: {
          durable: false
        },
      },
    });
  }

  public send(pattern: any, data: any) {
    return this.client.send(pattern, data);
  }
}
`,
    "src/infrastructure/messaging/messaging.module.ts": `import { Module } from '@nestjs/common';
import { RabbitMQService } from './rabbitmq.service';

@Module({
  providers: [RabbitMQService],
  exports: [RabbitMQService],
})
export class MessagingModule {}
`,
    "src/core/filters/http-exception.filter.ts": `import { ExceptionFilter, Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();

    response
      .status(status)
      .json({
        statusCode: status,
        timestamp: new Date().toISOString(),
        path: request.url,
      });
  }
}
`,
    "src/core/interceptors/transform.interceptor.ts": `import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
  data: T;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    return next.handle().pipe(map(data => ({ data })));
  }
}
`
};

for (const [filePath, content] of Object.entries(files)) {
    const fullPath = path.join(rootDir, filePath);
    if (!fs.existsSync(fullPath)) {
        fs.writeFileSync(fullPath, content);
    }
}

console.log("Done generating files.");
