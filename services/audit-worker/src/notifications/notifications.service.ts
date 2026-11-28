import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Logger } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';

// Di dalam class NotificationsService:

@Injectable()
export class NotificationsService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly firebaseService: FirebaseService,
    ) {}
    
    private readonly logger = new Logger(NotificationsService.name);

    async registerDeviceToken(userId: string, token: string) {
        return this.prisma.deviceToken.upsert({
            where: { token },
            update: {
                userId,
                isActive: true,
            },
            create: {
                userId,
                token,
                platform: 'WEB',
            },
            select: {
                id: true,
                userId: true,
                platform: true,
                isActive: true,
            },
        });
    }

    async sendProfileUpdatedPush(event: {
        eventId: string;
        employeeId: string;
        employeeName: string;
        changedFields: string[];
    }) {
        const devices = await this.prisma.deviceToken.findMany({
            where: { isActive: true },
            select: {
            id: true,
            token: true,
            },
        });

        if (devices.length === 0) {
            this.logger.log('No active HR devices registered');
            return;
        }

        // FCM multicast maksimal 500 token per request.
        for (let i = 0; i < devices.length; i += 500) {
            const batch = devices.slice(i, i + 500);

            try {
                const response = await this.firebaseService.sendPushNotification(
                    batch.map((device) => device.token),
                    {
                    title: 'Employee Profile Updated',
                    body: `${event.employeeName} updated their profile`,
                    eventId: event.eventId,
                    employeeId: event.employeeId,
                    changedFields: event.changedFields.join(', '),
                    url: '/',
                    },
                );

                if (!response) continue;

                const invalidTokens = batch.filter((_, index) => {
                    const result = response.responses[index];

                    return (
                    !result.success &&
                    (
                        result.error?.code ===
                        'messaging/registration-token-not-registered' ||
                        result.error?.code ===
                        'messaging/invalid-registration-token'
                    )
                    );
                });

                // Nonaktifkan token yang sudah tidak valid.
                await Promise.all(
                    invalidTokens.map((device) =>
                    this.prisma.deviceToken.update({
                        where: { id: device.id },
                        data: { isActive: false },
                    }),
                    ),
                );

                this.logger.log(
                    `Push notification sent: ${response.successCount} success, ${response.failureCount} failed`,
                );
            } catch (error) {
                // FCM failure tidak boleh menggagalkan audit processing.
                this.logger.error('Failed to send FCM notification', error);
            }
        }
    }
}