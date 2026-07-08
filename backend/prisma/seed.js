const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Seed Roles
  const managerRole = await prisma.role.upsert({
    where: { name: 'Manager' },
    update: {},
    create: { name: 'Manager' },
  });

  const memberRole = await prisma.role.upsert({
    where: { name: 'Team Member' },
    update: {},
    create: { name: 'Team Member' },
  });

  console.log('Roles seeded:', { managerRole, memberRole });

  // 2. Seed Projects
  const projects = [
    { name: 'Client A', description: 'Development of Client A enterprise portal' },
    { name: 'Internal Tooling', description: 'Developer productivity tools and devops improvements' },
    { name: 'R&D', description: 'Research and development on machine learning models' },
    { name: 'Marketing', description: 'Company website redesign and social media presence' },
  ];

  for (const p of projects) {
    await prisma.project.upsert({
      where: { name: p.name },
      update: {},
      create: p,
    });
  }
  console.log('Projects seeded.');

  // 3. Seed Users
  const passwordHash = await bcrypt.hash('password123', 10);

  const managerUser = await prisma.user.upsert({
    where: { email: 'manager@example.com' },
    update: {},
    create: {
      name: 'Jane Manager',
      email: 'manager@example.com',
      password_hash: passwordHash,
      role_id: managerRole.id,
    },
  });

  const memberUser = await prisma.user.upsert({
    where: { email: 'member@example.com' },
    update: {},
    create: {
      name: 'John Member',
      email: 'member@example.com',
      password_hash: passwordHash,
      role_id: memberRole.id,
    },
  });

  console.log('Users seeded:', {
    manager: managerUser.email,
    member: memberUser.email,
  });

  console.log('Seeding complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
