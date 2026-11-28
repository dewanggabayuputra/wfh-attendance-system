
import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import amqp, { Channel, ChannelModel } from 'amqplib';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class RabbitMQConsumer
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(RabbitMQConsumer.name);
  private connection: ChannelModel;
  private channel: Channel;

  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: NotificationsGateway,
    private readonly notificationsService: NotificationsService,
  ) {}

  async onModuleInit() {
    const url =
      process.env.RABBITMQ_URL ??
      'amqp://guest:guest@localhost:5672';

    this.connection = await amqp.connect(url);
    this.channel = await this.connection.createChannel();

    await this.channel.assertQueue('employee.profile.updated', {
      durable: true,
    });

    this.channel.prefetch(10);

    await this.channel.consume(
      'employee.profile.updated',
      async (message) => {
        if (!message) return;

        try {
          const event = JSON.parse(message.content.toString());

          const payload = event.payload;

          await this.prisma.auditLog.upsert({
            where: { eventId: event.eventId },
            create: {
              eventId: event.eventId,
              eventType: event.eventType,
              employeeId: payload.employeeId,
              employeeName: payload.employeeName,
              email: payload.email,
              changedFields: payload.changedFields,
              occurredAt: new Date(payload.changedAt),
            },
            update: {},
          });

          this.gateway.sendProfileUpdated({
            eventId: event.eventId,
            ...payload,
          });

          await this.notificationsService.sendProfileUpdatedPush({
            eventId: event.eventId,
            employeeId: payload.employeeId,
            employeeName: payload.employeeName,
            changedFields: payload.changedFields,
          });

          this.channel.ack(message);
          this.logger.log(`Processed event ${event.eventId}`);
        } catch (error) {
          this.logger.error('Failed to process message', error);

          // Requeue agar message bisa dicoba kembali.
          this.channel.nack(message, false, true);
        }
      },
    );

    this.logger.log('RabbitMQ consumer started');
  }

  async onModuleDestroy() {
    await this.channel?.close();
    await this.connection?.close();
  }
}
