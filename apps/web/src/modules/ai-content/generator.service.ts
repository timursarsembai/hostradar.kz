import { prisma } from '@/lib/prisma';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY || process.env.OPENAI_API_KEY || 'dummy_key',
  baseURL: process.env.DEEPSEEK_API_KEY ? 'https://api.deepseek.com/v1' : undefined
});

export async function generateArticleDraft(articleId: string, factBundleId: string) {
  const bundle = await prisma.articleFactBundle.findUnique({
    where: { id: factBundleId }
  });

  if (!bundle) throw new Error("Fact bundle not found");

  const systemPrompt = `You are an expert IT journalist. Write an objective, well-structured review of hosting plans based ONLY on the provided JSON facts.
Format the output in Markdown. Be concise, highlight the pros and cons based strictly on the provided specifications.
Do not invent any prices, features, or performance metrics.
Language: Russian.`;

  const userPrompt = `Facts:\n${JSON.stringify(bundle.facts, null, 2)}`;

  const aiRun = await prisma.aiGenerationRun.create({
    data: {
      article_id: articleId,
      fact_bundle_id: factBundleId,
      purpose: 'draft',
      provider: process.env.DEEPSEEK_API_KEY ? 'deepseek' : 'openai',
      model: 'deepseek-chat',
      status: 'pending'
    }
  });

  try {
    const start = Date.now();
    
    // Check if we have a real key, otherwise return mock to allow testing UI
    let content = "";
    let usage = { prompt_tokens: 100, completion_tokens: 350 };
    
    if (process.env.DEEPSEEK_API_KEY || process.env.OPENAI_API_KEY) {
      const response = await openai.chat.completions.create({
        model: process.env.DEEPSEEK_API_KEY ? 'deepseek-chat' : 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      });
      content = response.choices[0]?.message?.content || "";
      usage = response.usage as any;
    } else {
      // Mock delay
      await new Promise(r => setTimeout(r, 2000));
      content = `# Сравнение тарифов VPS\n\nЭто автоматически сгенерированный тестовый текст, так как API ключ не был предоставлен.\n\nВ будущем здесь будет объективный анализ тарифов на основе Fact Bundle.\n\n## Характеристики\nМы проанализировали ${((bundle.facts as any[]) || []).length} тарифа.`;
    }

    const latency = Date.now() - start;

    await prisma.aiGenerationRun.update({
      where: { id: aiRun.id },
      data: {
        status: 'success',
        input_tokens: usage?.prompt_tokens,
        output_tokens: usage?.completion_tokens,
        latency_ms: latency,
        finished_at: new Date()
      }
    });

    const lastVersion = await prisma.articleVersion.findFirst({
      where: { article_id: articleId },
      orderBy: { version_number: 'desc' }
    });
    
    const versionNumber = (lastVersion?.version_number || 0) + 1;

    const version = await prisma.articleVersion.create({
      data: {
        article_id: articleId,
        version_number: versionNumber,
        origin: 'llm_generation',
        markdown: content
      }
    });

    await prisma.article.update({
      where: { id: articleId },
      data: { status: 'pending_review' }
    });

    return version;
  } catch (error: any) {
    await prisma.aiGenerationRun.update({
      where: { id: aiRun.id },
      data: {
        status: 'error',
        error_code: error.message,
        finished_at: new Date()
      }
    });
    throw error;
  }
}
