'use server';

import { createDraftArticle } from '@/modules/editorial/fact-bundle.service';
import { generateArticleDraft } from '@/modules/ai-content/generator.service';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';

export async function generateNewReviewAction(formData: FormData) {
  const title = formData.get('title') as string;
  const type = formData.get('type') as string;
  const planIds = formData.getAll('planIds') as string[];

  if (!title || !type || planIds.length === 0) {
    throw new Error('Title, type and at least one plan are required');
  }

  // 1. Create Fact Bundle & Article
  const { article, bundle } = await createDraftArticle(title, type, planIds);

  // 2. Run LLM Generation
  await generateArticleDraft(article.id, bundle.id);

  redirect(`/editorial/review/${article.id}`);
}

export async function approveArticleAction(articleId: string) {
  await prisma.article.update({
    where: { id: articleId },
    data: { 
      status: 'approved',
      approved_at: new Date()
    }
  });
  
  redirect('/editorial');
}

export async function publishArticleAction(articleId: string) {
  await prisma.$transaction([
    prisma.article.update({
      where: { id: articleId },
      data: { 
        status: 'published',
        published_at: new Date()
      }
    }),
    prisma.publication.create({
      data: {
        article_id: articleId,
        status: 'published',
        published_at: new Date()
      }
    })
  ]);
  
  redirect('/editorial');
}
