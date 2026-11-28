
import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import amqp, { ChannelModel, ConfirmChannel } from 'amqplib';

@Injectable()
export class RabbitMQService
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(RabbitMQService.name);
  private connection: ChannelModel;
  private channel: ConfirmChannel;

  async onModuleInit() {
    const url =
      process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672';

    this.connection = await amqp.connect(url);
    this.channel = await this.connection.createConfirmChannel();

    await this.channel.assertQueue('employee.profile.updated', {
      durable: true,
    });

    this.logger.log('Connected to RabbitMQ');
  }

  async publish(queue: string, message: unknown) {
    if (!this.channel) {
      throw new Error('RabbitMQ channel is not initialized');
    }

    this.channel.sendToQueue(
      queue,
      Buffer.from(JSON.stringify(message)),
      { persistent: true },
    );

    await this.channel.waitForConfirms();
  }

  async onModuleDestroy() {
    await this.channel?.close();
    await this.connection?.close();
  }
}
