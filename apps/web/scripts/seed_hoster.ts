import { prisma } from "../src/lib/prisma";

async function main() {
  const provider = await prisma.provider.upsert({
    where: { slug: 'hoster-kz' },
    update: {},
    create: {
      slug: 'hoster-kz',
      name: 'Hoster.kz',
      legal_name: 'ТОО "Hoster.KZ"',
      website_url: 'https://hoster.kz',
      country_code: 'KZ',
      status: 'ACTIVE',
    },
  });
  console.log('Upserted provider:', provider.slug);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    process.exit(0);
  });
