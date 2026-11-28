
import {
  Injectable,
  NotFoundException,
  ConflictException,
  UnauthorizedException,
  BadRequestException
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';

import * as bcrypt from 'bcrypt';
import { Prisma } from '@prisma/employee-client';

@Injectable()
export class EmployeesService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Get current employee profile
  async getProfile(employeeId: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
      select: {
        id: true,
        name: true,
        email: true,
        position: true,
        phoneNumber: true,
        photoUrl: true,
        role: true,
        createdAt: true,
      },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    return employee;
  }

  // HR: Get all employees
  async findAll(page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [employees, total] = await Promise.all([
      this.prisma.employee.findMany({
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
        select: {
          id: true,
          name: true,
          email: true,
          position: true,
          phoneNumber: true,
          photoUrl: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      }),
      this.prisma.employee.count(),
    ]);

    return {
      data: employees,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // HR: Create employee
  async create(dto: CreateEmployeeDto) {
    const passwordHash = await bcrypt.hash(dto.password, 12);

    try {
      return await this.prisma.employee.create({
        data: {
          name: dto.name,
          email: dto.email,
          passwordHash,
          position: dto.position,
          phoneNumber: dto.phoneNumber,
          role: dto.role ?? 'EMPLOYEE',
        },
        select: {
          id: true,
          name: true,
          email: true,
          position: true,
          phoneNumber: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email already registered');
      }

      throw error;
    }
  }

  // HR: Update employee data
  async update(id: string, dto: UpdateEmployeeDto) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    try {
      return await this.prisma.employee.update({
        where: { id },
        data: dto,
        select: {
          id: true,
          name: true,
          email: true,
          position: true,
          phoneNumber: true,
          photoUrl: true,
          role: true,
          isActive: true,
          updatedAt: true,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email already registered');
      }

      throw error;
    }
  }

  // Employee: Update own profile
  
async updateProfile(
    employeeId: string,
    dto: UpdateProfileDto,
  ) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    
    const changedFields = (
      ['phoneNumber', 'photoUrl'] as const
    ).filter(
      (field) =>
        dto[field] !== undefined && dto[field] !== employee[field],
    );

    if (changedFields.length === 0) {
      return this.getProfile(employeeId);
    }

    const updatedEmployee = await this.prisma.$transaction(
      async (tx) => {
        const updated = await tx.employee.update({
          where: { id: employeeId },
          data: dto,
          select: {
            id: true,
            name: true,
            email: true,
            phoneNumber: true,
            photoUrl: true,
            position: true,
            role: true,
          },
        });

        await tx.outboxEvent.create({
          data: {
            eventType: 'employee.profile.updated',
            aggregateId: employeeId,
            payload: {
              employeeId,
              employeeName: updated.name,
              email: updated.email,
              changedFields,
              changedAt: new Date().toISOString(),
            },
          },
        });

        return updated;
      },
    );

    return updatedEmployee;
  }

  async updatePassword(
    employeeId: string,
    dto: UpdatePasswordDto,
  ) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    const isPasswordValid = await bcrypt.compare(
      dto.currentPassword,
      employee.passwordHash,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException(
        'New password must be different from current password',
      );
    }

    const newPasswordHash = await bcrypt.hash(dto.newPassword, 12);

    await this.prisma.$transaction(async (tx) => {
      await tx.employee.update({
        where: { id: employeeId },
        data: {
          passwordHash: newPasswordHash,
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType: 'employee.password.updated',
          aggregateId: employeeId,
          payload: {
            employeeId,
            employeeName: employee.name,
            email: employee.email,
            changedFields: ['password'],
            changedAt: new Date().toISOString(),
          },
        },
      });
    });

    return {
      message: 'Password updated successfully',
    };
  }

  async updateProfilePhoto(
    employeeId: string,
    filename: string,
  ) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    const photoUrl = `/uploads/profiles/${filename}`;

    const updatedEmployee = await this.prisma.$transaction(
      async (tx) => {
        const updated = await tx.employee.update({
          where: { id: employeeId },
          data: { photoUrl },
          select: {
            id: true,
            name: true,
            email: true,
            position: true,
            phoneNumber: true,
            photoUrl: true,
          },
        });

        await tx.outboxEvent.create({
          data: {
            eventType: 'employee.profile.updated',
            aggregateId: employeeId,
            payload: {
              employeeId,
              employeeName: employee.name,
              email: employee.email,
              changedFields: ['photoUrl'],
              changedAt: new Date().toISOString(),
            },
          },
        });

        return updated;
      },
    );

    return updatedEmployee;
  }
}
