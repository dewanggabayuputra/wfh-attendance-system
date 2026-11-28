
import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  UseGuards,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';

import { AttendanceService } from './attendance.service';
import { AttendanceSummaryDto } from './dto/attendance-summary.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('attendance')
export class AttendanceController {
  constructor(
    private readonly attendanceService: AttendanceService,
  ) {}

  @Post('check-in')
  checkIn(@CurrentUser() user: { id: string }) {
    return this.attendanceService.checkIn(user.id);
  }

  @Post('check-out')
  checkOut(@CurrentUser() user: { id: string }) {
    return this.attendanceService.checkOut(user.id);
  }

  @Get('my-summary')
  getMySummary(
    @CurrentUser() user: { id: string },
    @Query() dto: AttendanceSummaryDto,
  ) {
    return this.attendanceService.getMySummary(
      user.id,
      dto,
    );
  }

  @Roles('HR_ADMIN')
  @Get('admin')
  getAllAttendance(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe)
    page: number,

    @Query('limit', new DefaultValuePipe(10), ParseIntPipe)
    limit: number,
  ) {
    return this.attendanceService.getAllAttendance(
      Math.max(1, page),
      Math.min(100, Math.max(1, limit)),
    );
  }
}
