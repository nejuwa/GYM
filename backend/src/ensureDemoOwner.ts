import dotenv from 'dotenv';
import prisma from './config/db';
import { AccountStatus, Role } from './types';
import { hashPassword } from './utils/password';

dotenv.config();

const DEMO_EMAIL = 'owner@gymmis.com';
const DEMO_PASSWORD = 'admin123';
const DEMO_FULL_NAME = 'Demo Owner';

const main = async () => {
  const existingByEmail = await prisma.user.findUnique({ where: { email: DEMO_EMAIL } });
  if (existingByEmail) {
    console.log(`Demo owner account already exists for ${DEMO_EMAIL}.`);
    return;
  }

  let username = 'seed-owner';
  let suffix = 2;
  while (await prisma.user.findUnique({ where: { username } })) {
    username = `seed-owner-${suffix}`;
    suffix += 1;
  }

  await prisma.user.create({
    data: {
      email: DEMO_EMAIL,
      username,
      passwordHash: await hashPassword(DEMO_PASSWORD),
      fullName: DEMO_FULL_NAME,
      role: Role.OWNER,
      status: AccountStatus.ACTIVE,
    },
  });

  console.log(`Demo owner account created for ${DEMO_EMAIL}.`);
};

main()
  .catch((error) => {
    console.error('Demo owner setup failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
