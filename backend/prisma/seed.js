const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // ── AGENT CODES ──────────────────────────
  const codes = [
    'AGENT001',
    'AGENT002', 
    'AGENT003',
    'FIELD001',
    'FIELD002'
  ];

  for (const code of codes) {
    await prisma.agentCode.upsert({
      where: { code },
      update: {},
      create: { code }
    });
  }

  console.log('✅ Agent codes seeded!');
  console.log('Codes:', codes.join(', '));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());