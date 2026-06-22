'use server';

import { prisma } from '@/lib/prisma';

export async function getVpsPlans() {
  const plans = await prisma.plan.findMany({
    where: {
      category: 'vps',
      status: 'active',
    },
    include: {
      provider: true,
      snapshots: {
        orderBy: {
          created_at: 'desc',
        },
        take: 1,
        include: {
          prices: {
            where: { price_type: 'regular' },
            take: 1
          }
        }
      }
    }
  });

  return plans.map((plan: any) => {
    const latestSnapshot = plan.snapshots[0];
    const price = latestSnapshot?.prices[0];
    const features = latestSnapshot?.normalized_data as any;

    return {
      id: plan.id,
      name: plan.display_name || plan.source_name,
      provider: plan.provider.name,
      url: plan.source_url,
      features: features || {},
      price: price ? {
        amount: Number(price.amount_minor) / 100,
        currency: price.currency,
        period: price.billing_period
      } : null
    };
  });
}
