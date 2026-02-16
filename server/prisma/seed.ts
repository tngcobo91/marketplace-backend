
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const categories = [
    { name: 'Smartphones', slug: 'smartphones' },
    { name: 'Laptops', slug: 'laptops' },
    { name: 'Tablets', slug: 'tablets' },
    { name: 'TVs', slug: 'tvs' },
    { name: 'Audio & Headphones', slug: 'audio' },
    { name: 'Gaming Consoles', slug: 'gaming' },
    { name: 'Cameras', slug: 'cameras' }
  ];

  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
  }

  console.log('Seeded categories.');
}

main().finally(async () => {
  await prisma.$disconnect();
});
