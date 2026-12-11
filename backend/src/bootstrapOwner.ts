import dotenv from 'dotenv';
import prisma from './config/db';
import { AccountStatus, Role } from './types';
import { hashPassword } from './utils/password';

dotenv.config();

const main = async () => {
  const userCount = await prisma.user.count();
  if (userCount > 0) {
    console.log('Initial owner bootstrap skipped: user accounts already exist.');
    return;
  }

  const required = ['BOOTSTRAP_OWNER_EMAIL', 'BOOTSTRAP_OWNER_USERNAME', 'BOOTSTRAP_OWNER_PASSWORD'] as const;
  const missing = required.filter((key) => !process.env[key]?.trim());
  if (missing.length > 0) {
    throw new Error(`Missing required initial owner environment variables: ${missing.join(', ')}`);
  }

  const email = process.env.BOOTSTRAP_OWNER_EMAIL!.trim().toLowerCase();
  const username = process.env.BOOTSTRAP_OWNER_USERNAME!.trim();
  const password = process.env.BOOTSTRAP_OWNER_PASSWORD!;
  const fullName = process.env.BOOTSTRAP_OWNER_FULL_NAME?.trim() || 'Gym Owner';

  if (password.length < 12) {
    throw new Error('BOOTSTRAP_OWNER_PASSWORD must be at least 12 characters long.');
  }

  await prisma.user.create({
    data: {
      email,
      username,
      passwordHash: await hashPassword(password),
      fullName,
      role: Role.OWNER,
      status: AccountStatus.ACTIVE,
    },
  });

  console.log(`Initial owner account created for ${email}.`);
};

main()
  .catch((error) => {
    console.error('Initial owner bootstrap failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
