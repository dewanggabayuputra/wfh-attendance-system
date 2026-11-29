import { Injectable, OnModuleInit, Logger } from '@nestjs/common';

import {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
} from 'firebase-admin/app';

import { getMessaging } from 'firebase-admin/messaging';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private readonly logger = new Logger(FirebaseService.name);

  onModuleInit() {
    if (getApps().length === 0) {
      const projectId = process.env.FIREBASE_PROJECT_ID;
      const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
      const privateKey = process.env.FIREBASE_PRIVATE_KEY;
      const hasAnyServiceAccountValue = Boolean(
        projectId || clientEmail || privateKey,
      );

      if (
        hasAnyServiceAccountValue &&
        !(projectId && clientEmail && privateKey)
      ) {
        throw new Error(
          'FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY must be configured together',
        );
      }

      const credential =
        projectId && clientEmail && privateKey
          ? cert({
              projectId,
              clientEmail,
              privateKey: privateKey.replace(/\\n/g, '\n'),
            })
          : applicationDefault();

      initializeApp({ credential });
    }

    this.logger.log('Firebase Admin initialized');
  }

  async sendPushNotification(tokens: string[], data: Record<string, string>) {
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
