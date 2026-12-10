const { PrismaClient } = require("@prisma/client");

async function bootstrap() {
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL;
  const passwordHash = process.env.BOOTSTRAP_ADMIN_BCRYPT;
  if (!email && !passwordHash) return;
  if (!email || !/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(passwordHash || "")) {
    throw new Error("The initial administrator email and bcrypt hash are required together.");
  }
  const prisma = new PrismaClient();
  try {
    await prisma.platformAdmin.upsert({
      where: { email },
      update: {},
      create: { email, name: "Mng’ale Spa", passwordHash, role: "SUPER_ADMIN", isActive: true },
    });
  } finally {
    await prisma.$disconnect();
  }
}

bootstrap().catch(() => {
  console.error("Could not initialize the platform administrator.");
  process.exitCode = 1;
});
