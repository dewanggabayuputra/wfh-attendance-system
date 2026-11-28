import {
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';

import { JwtService } from '@nestjs/jwt';
import { Server, Socket } from 'socket.io';
import {
  Injectable,
  Logger,
} from '@nestjs/common';

interface JwtPayload {
  sub: string;
  email: string;
  role: 'EMPLOYEE' | 'HR_ADMIN';
}

@Injectable()
@WebSocketGateway({
  namespace: '/notifications',
  cors: {
    origin: 'http://localhost:5174',
    credentials: true,
  },
})
export class NotificationsGateway {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(
    NotificationsGateway.name,
  );

  constructor(
    private readonly jwtService: JwtService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers.authorization?.replace(
          /^Bearer\s+/i,
          '',
        );

      if (!token) {
        throw new Error('Missing token');
      }

      const payload =
        await this.jwtService.verifyAsync<JwtPayload>(token);

      if (payload.role !== 'HR_ADMIN') {
        throw new Error('Forbidden');
      }

      client.data.user = {
        sub: payload.sub,
        email: payload.email,
        role: payload.role,
      };

      this.logger.log(
        `HR Admin connected: ${payload.email}`,
      );
    } catch {
      this.logger.warn(
        `Rejected socket connection: ${client.id}`,
      );

      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  sendProfileUpdated(payload: Record<string, unknown>) {
    this.server.emit('employee.profile.updated', payload);
  }
}