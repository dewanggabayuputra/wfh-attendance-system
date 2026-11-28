import {
  Injectable,
  OnModuleInit,
  Logger,
} from '@nestjs/common';

import {
  applicationDefault,
  getApps,
  initializeApp,
} from 'firebase-admin/app';

import { getMessaging } from 'firebase-admin/messaging';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private readonly logger = new Logger(FirebaseService.name);

  onModuleInit() {
    if (getApps().length === 0) {
      initializeApp({
        credential: applicationDefault(),
      });
    }

    this.logger.log('Firebase Admin initialized');
  }

  async sendPushNotification(
    tokens: string[],
    data: Record<string, string>,
  ) {
    if (tokens.length === 0) return;

    const messaging = getMessaging();

    const response = await messaging.sendEachForMulticast({
      tokens,
      data,
    });

    this.logger.log(
      `FCM sent: ${response.successCount}, failed: ${response.failureCount}`,
    );

    return response;
  }
}