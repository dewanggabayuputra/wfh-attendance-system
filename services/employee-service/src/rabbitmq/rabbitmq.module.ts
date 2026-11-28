
import { Global, Module } from '@nestjs/common';
import { OutboxPublisher } from '../outbox/outbox-publisher.service';
import { RabbitMQService } from './rabbitmq.service';

@Global()
@Module({
  providers: [RabbitMQService, OutboxPublisher],
  exports: [RabbitMQService],
})
export class RabbitMQModule {}
