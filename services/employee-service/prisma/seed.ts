import { PrismaClient, Role } from '@prisma/employee-client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Admin123!', 12);

  await prisma.employee.upsert({
    where: {
      email: 'admin@company.com',
    },
    update: {},
    create: {
      name: 'HR Administrator',
      email: 'admin@company.com',
      passwordHash,
      position: 'HR Administrator',
      role: Role.HR_ADMIN,
    },
  });

  const employeePasswordHash = await bcrypt.hash('Employee123!', 12);
  const employees = [
    { name: 'Employee One', email: 'employee1@company.com', position: 'Staff' },
    { name: 'Employee Two', email: 'employee2@company.com', position: 'Staff' },
    {
      name: 'Employee Three',
      email: 'employee3@company.com',
      position: 'Staff',
    },
    {
      name: 'Employee Four',
      email: 'employee4@company.com',
      position: 'Staff',
    },
    {
      name: 'Employee Five',
      email: 'employee5@company.com',
      position: 'Staff',
    },
  ];

  for (const employee of employees) {
    await prisma.employee.upsert({
      where: {
        email: employee.email,
      },
      update: {},
      create: {
        ...employee,
        passwordHash: employeePasswordHash,
        role: Role.EMPLOYEE,
      },
    });
  }

  console.log('HR Admin and 5 employees seeded successfully');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
