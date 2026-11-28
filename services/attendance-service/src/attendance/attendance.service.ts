
import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AttendanceSummaryDto } from './dto/attendance-summary.dto';
import {
  getBusinessDate,
  toDatabaseDate,
  formatBusinessDate,
} from '../common/date.util';

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  private getTodayRange() {
    const now = new Date();

    const start = new Date(now);
    start.setHours(0, 0, 0, 0);

    const end = new Date(now);
    end.setHours(23, 59, 59, 999);

    return { start, end };
  }

  async checkIn(employeeId: string) {
    const today = getBusinessDate();
    const attendanceDate = toDatabaseDate(today);

    try {
      return await this.prisma.attendance.create({
        data: {
          employeeId,
          attendanceDate,
          checkInAt: new Date(),
          status: 'PRESENT',
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'You have already checked in today',
        );
      }

      throw error;
    }
  }

  async checkOut(employeeId: string) {
    const today = getBusinessDate();
    const attendanceDate = toDatabaseDate(today);

    const attendance = await this.prisma.attendance.findUnique({
      where: {
        employeeId_attendanceDate: {
          employeeId,
          attendanceDate,
        },
      },
    });

    if (!attendance || !attendance.checkInAt) {
      throw new BadRequestException(
        'You must check in before checking out',
      );
    }

    if (attendance.checkOutAt) {
      throw new ConflictException(
        'You have already checked out today',
      );
    }

    const result = await this.prisma.attendance.updateMany({
      where: {
        id: attendance.id,
        checkOutAt: null,
      },
      data: {
        checkOutAt: new Date(),
      },
    });

    if (result.count === 0) {
      throw new ConflictException(
        'You have already checked out today',
      );
    }

    return this.prisma.attendance.findUnique({
      where: {
        id: attendance.id,
      },
    });
  }

  async getMySummary(
    employeeId: string,
    dto: AttendanceSummaryDto,
  ) {
    const startDate = new Date(`${dto.startDate}T00:00:00.000Z`);
    const endDate = new Date(`${dto.endDate}T00:00:00.000Z`);

    if (startDate > endDate) {
      throw new BadRequestException(
        'Start date must be before or equal to end date',
      );
    }

    const records = await this.prisma.attendance.findMany({
      where: {
        employeeId,
        attendanceDate: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: {
        attendanceDate: 'desc',
      },
    });

    return records;
  }

  async getAllAttendance(
    page = 1,
    limit = 10,
  ) {
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.attendance.findMany({
        skip,
        take: limit,
        orderBy: {
          attendanceDate: 'desc',
        },
      }),
      this.prisma.attendance.count(),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
