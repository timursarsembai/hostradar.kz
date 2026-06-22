import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import ReactMarkdown from 'react-markdown';
import Link from 'next/link';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await prisma.article.findUnique({ where: { slug } });
  
  if (!article) return {};
  
  return {
    title: article.meta_title || `${article.title} | HostRadar`,
    description: article.meta_description || article.lead || `Подробный обзор ${article.title}`,
  };
}

export default async function ReviewPage({ params }: Props) {
  const { slug } = await params;
  
  const article = await prisma.article.findUnique({
    where: { slug },
    include: {
      versions: {
        orderBy: { version_number: 'desc' },
        take: 1
      }
    }
  });

  if (!article || article.status !== 'published') {
    notFound();
  }

  const content = article.versions[0]?.markdown || '';

  // JSON-LD Schema
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    datePublished: article.published_at?.toISOString(),
    dateModified: article.updated_at.toISOString(),
  };

  return (
    <main className="container mx-auto p-8 max-w-4xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      <div className="mb-8">
        <Link href="/reviews" className="text-blue-600 hover:underline mb-4 inline-block">&larr; Все обзоры</Link>
        <h1 className="text-4xl font-bold mb-4">{article.title}</h1>
        <div className="text-slate-500">
          Опубликовано: {article.published_at?.toLocaleDateString('ru-RU')}
        </div>
      </div>

      <article className="prose prose-slate prose-lg max-w-none prose-headings:font-semibold prose-a:text-blue-600">
        <ReactMarkdown>{content}</ReactMarkdown>
      </article>
      
      <div className="mt-12 p-6 bg-slate-50 rounded-xl text-sm text-slate-600">
        <strong>Прозрачность:</strong> Этот обзор сгенерирован автоматически на основе строгих фактов из нашей базы данных тарифов. Мы не продаем места в рейтингах и не скрываем плохие условия.
      </div>
    </main>
  );
}
