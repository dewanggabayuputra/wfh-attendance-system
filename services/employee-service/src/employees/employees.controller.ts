
import {
  Body,
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';

import { EmployeesService } from './employees.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';

import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { randomUUID } from 'crypto';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class EmployeesController {
  constructor(
    private readonly employeesService: EmployeesService,
  ) {}

  // Employee: Get own profile
  @Get('employees/me')
  getMyProfile(
    @CurrentUser() user: { id: string },
  ) {
    return this.employeesService.getProfile(user.id);
  }

  // Employee: Update own profile
  @Patch('employees/me')
  updateMyProfile(
    @CurrentUser() user: { id: string },
    @Body() dto: UpdateProfileDto,
  ) {
    return this.employeesService.updateProfile(
      user.id,
      dto,
    );
  }

  // HR: Get all employees
  @Get('admin/employees')
  @Roles('HR_ADMIN')
  findAll(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    return this.employeesService.findAll(
      Number(page),
      Number(limit),
    );
  }

  // HR: Create employee
  @Post('admin/employees')
  @Roles('HR_ADMIN')
  create(
    @Body() dto: CreateEmployeeDto,
  ) {
    return this.employeesService.create(dto);
  }

  // HR: Update employee
  @Patch('admin/employees/:id')
  @Roles('HR_ADMIN')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEmployeeDto,
  ) {
    return this.employeesService.update(id, dto);
  }

  @Patch('me/password')
  async updatePassword(
    @CurrentUser() user: any,
    @Body() dto: UpdatePasswordDto,
  ) {
    return this.employeesService.updatePassword(user.sub, dto);
  }

  @Patch('me/photo')
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: diskStorage({
        destination: join(process.cwd(), 'uploads/profiles'),
        filename: (req, file, callback) => {
          const uniqueName = `${randomUUID()}${extname(file.originalname)}`;
          callback(null, uniqueName);
        },
      }),
      limits: {
        fileSize: 2 * 1024 * 1024, // 2 MB
      },
      fileFilter: (req, file, callback) => {
        const allowedMimeTypes = [
          'image/jpeg',
          'image/png',
          'image/webp',
        ];

        if (!allowedMimeTypes.includes(file.mimetype)) {
          return callback(
            new BadRequestException('Only JPG, PNG, and WEBP are allowed'),
            false,
          );
        }

        callback(null, true);
      },
    }),
  )
  async uploadProfilePhoto(
    @CurrentUser() user: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Photo file is required');
    }

    return this.employeesService.updateProfilePhoto(
      user.sub,
      file.filename,
    );
  }
}
