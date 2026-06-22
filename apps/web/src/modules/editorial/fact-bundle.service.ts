import { prisma } from '@/lib/prisma';
import crypto from 'crypto';

export async function createFactBundle(articleId: string, planIds: string[], schemaVersion = "1.0") {
  const plans = await prisma.plan.findMany({
    where: { id: { in: planIds } },
    include: {
      provider: true,
      snapshots: {
        orderBy: { created_at: 'desc' },
        take: 1,
        include: {
          prices: { where: { price_type: 'regular' }, take: 1 }
        }
      }
    }
  });

  const facts = plans.map(plan => {
    const snap = plan.snapshots[0];
    const price = snap?.prices[0];
    return {
      plan_id: plan.id,
      provider_name: plan.provider.name,
      plan_name: plan.display_name || plan.source_name,
      url: plan.source_url,
      features: snap?.normalized_data,
      price: price ? {
        amount: Number(price.amount_minor) / 100,
        currency: price.currency,
        period: price.billing_period
      } : null
    };
  });

  const sourceSnapshotIds = plans.map(p => p.snapshots[0]?.id).filter(Boolean) as string[];

  const contentHash = crypto.createHash('sha256').update(JSON.stringify(facts)).digest('hex');

  const bundle = await prisma.articleFactBundle.create({
    data: {
      article_id: articleId,
      schema_version: schemaVersion,
      parameters: { plan_ids: planIds },
      facts: facts,
      source_snapshot_ids: sourceSnapshotIds,
      content_hash: contentHash
    }
  });

  return bundle;
}

export async function createDraftArticle(title: string, type: string, planIds: string[]) {
  const article = await prisma.article.create({
    data: {
      title,
      type,
      slug: `draft-${Date.now()}`,
      data_as_of: new Date(),
      status: "draft"
    }
  });
  
  const bundle = await createFactBundle(article.id, planIds);
  return { article, bundle };
}

export async function getArticles() {
  return prisma.article.findMany({
    orderBy: { created_at: 'desc' },
    include: {
      versions: { orderBy: { version_number: 'desc' }, take: 1 }
    }
  });
}

export async function getArticle(id: string) {
  return prisma.article.findUnique({
    where: { id },
    include: {
      fact_bundles: { orderBy: { created_at: 'desc' }, take: 1 },
      versions: { orderBy: { version_number: 'desc' }, take: 1 },
      reviews: { orderBy: { created_at: 'desc' } }
    }
  });
}
