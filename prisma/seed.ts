import { PrismaClient } from "@prisma/client";
import { MOCK_SHOP_DOMAIN } from "../lib/mock-data";

const prisma = new PrismaClient();

async function main() {
  const shop = await prisma.shop.upsert({
    where: { shopDomain: MOCK_SHOP_DOMAIN },
    create: {
      shopDomain: MOCK_SHOP_DOMAIN,
      accessToken: "mock_token",
      scope: "read_products,write_products,read_orders,read_inventory",
      isInstalled: true,
      healthScore: 62,
      targetScore: 85,
    },
    update: {
      isInstalled: true,
      healthScore: 62,
    },
  });

  console.log(`Seeded shop: ${shop.shopDomain}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
