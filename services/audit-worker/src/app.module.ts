import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { RabbitMQModule } from './rabbitmq/rabbitmq.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { AuthModule } from './auth/auth.module';
@Module({
  imports: [
    PrismaModule, 
    RabbitMQModule, 
    AuditLogsModule, 
    AuthModule
  ],
})
export class AppModule {}