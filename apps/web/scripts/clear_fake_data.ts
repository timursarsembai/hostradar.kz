import { prisma } from "../src/lib/prisma";

async function main() {
  console.log("Starting DB cleanup for PS.kz fake data...");

  // Find the ps-kz provider
  const psKzProvider = await prisma.provider.findUnique({
    where: { slug: "ps-kz" }
  });

  if (!psKzProvider) {
    console.log("PS.kz provider not found. Exiting.");
    return;
  }

  // Find all plans for ps-kz
  const plans = await prisma.plan.findMany({
    where: { provider_id: psKzProvider.id }
  });

  console.log(`Found ${plans.length} plans for PS.kz.`);

  // Delete all prices, snapshots, and plans for this provider
  for (const plan of plans) {
    const snapshots = await prisma.planSnapshot.findMany({
      where: { plan_id: plan.id }
    });

    for (const snapshot of snapshots) {
      const deletedPrices = await prisma.price.deleteMany({
        where: { snapshot_id: snapshot.id }
      });
      console.log(`Deleted ${deletedPrices.count} prices for snapshot ${snapshot.id}`);
    }

    const deletedSnapshots = await prisma.planSnapshot.deleteMany({
      where: { plan_id: plan.id }
    });
    console.log(`Deleted ${deletedSnapshots.count} snapshots for plan ${plan.stable_key}`);
  }

  const deletedPlans = await prisma.plan.deleteMany({
    where: { provider_id: psKzProvider.id }
  });
  console.log(`Deleted ${deletedPlans.count} plans for PS.kz.`);

  console.log("Cleanup complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    // Note: Since we are using driver adapters with pg.Pool, 
    // prisma.$disconnect() might not fully terminate the process if the pool stays open.
    // So we use process.exit(0)
    process.exit(0);
  });
