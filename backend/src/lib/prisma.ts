import { PrismaClient } from '@prisma/client';

// Singleton pattern — reuse Prisma connection across the app
const prisma = new PrismaClient();

export default prisma;
