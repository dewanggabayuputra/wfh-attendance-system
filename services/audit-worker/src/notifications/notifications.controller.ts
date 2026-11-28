import {
  Body,
  Controller,
  Post,
  UseGuards,
} from '@nestjs/common';

import { NotificationsService } from './notifications.service';
import { RegisterDeviceTokenDto } from './dto/register-device-token.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('notifications')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
  ) {}

  @Post('device-token')
  @Roles('HR_ADMIN')
  async registerDeviceToken(
    @CurrentUser() user: { sub: string },
    @Body() dto: RegisterDeviceTokenDto,
  ) {
    await this.notificationsService.registerDeviceToken(
      user.sub,
      dto.token,
    );

    return {
      message: 'Device token registered successfully',
    };
  }
}