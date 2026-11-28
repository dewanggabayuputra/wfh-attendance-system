
import { Module } from '@nestjs/common';

import { EmployeesController } from './employees.controller';
import { EmployeesService } from './employees.service';

import { RolesGuard } from '../auth/guards/roles.guard';

@Module({
  controllers: [EmployeesController],
  providers: [
    EmployeesService,
    RolesGuard,
  ],
})
export class EmployeesModule {}
