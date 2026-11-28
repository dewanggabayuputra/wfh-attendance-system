
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditLogsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [data, total, unreadCount] = await Promise.all([
      this.prisma.auditLog.findMany({
        skip,
        take: limit,
        include: {
          reads: {
            where: { userId },
            select: { eventId: true },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.auditLog.count(),
      this.prisma.auditLog.count({
        where: {
          reads: {
            none: { userId },
          },
        },
      }),
    ]);

    return {
      data: data.map(({ reads, ...record }) => ({
        ...record,
        isRead: reads.length > 0,
      })),
      unreadCount,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async markAllAsRead(userId: string) {
    const auditLogs = await this.prisma.auditLog.findMany({
      select: { eventId: true },
    });

    if (auditLogs.length === 0) {
      return { markedCount: 0 };
    }

    const result = await this.prisma.auditLogRead.createMany({
      data: auditLogs.map(({ eventId }) => ({
        userId,
        eventId,
      })),
      skipDuplicates: true,
    });

    return { markedCount: result.count };
  }
}
