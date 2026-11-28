
import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RabbitMQService } from '../rabbitmq/rabbitmq.service';

@Injectable()
export class OutboxPublisher
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(OutboxPublisher.name);
  private timer: NodeJS.Timeout;
  private isProcessing = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly rabbitMQ: RabbitMQService,
  ) {}

  onModuleInit() {
    this.timer = setInterval(() => {
      void this.publishPendingEvents();
    }, 3000);
  }

  async publishPendingEvents() {
    if (this.isProcessing) return;

    this.isProcessing = true;

    try {
      const events = await this.prisma.outboxEvent.findMany({
        where: { publishedAt: null },
        orderBy: { createdAt: 'asc' },
        take: 20,
      });

      for (const event of events) {
        try {
          await this.rabbitMQ.publish(
            event.eventType,
            {
              eventId: event.id,
              eventType: event.eventType,
              payload: event.payload,
            },
          );

          await this.prisma.outboxEvent.update({
            where: { id: event.id },
            data: {
              publishedAt: new Date(),
              attempts: { increment: 1 },
            },
          });
        } catch (error) {
          await this.prisma.outboxEvent.update({
            where: { id: event.id },
            data: { attempts: { increment: 1 } },
          });

          this.logger.error(
            `Failed publishing event ${event.id}`,
            error,
          );
        }
      }
    } catch (error) {
      this.logger.error('Outbox polling failed', error);
    } finally {
      this.isProcessing = false;
    }
  }

  onModuleDestroy() {
    clearInterval(this.timer);
  }
}
