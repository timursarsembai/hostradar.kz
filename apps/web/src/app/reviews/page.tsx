import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Обзоры хостингов | HostRadar',
  description: 'Подробные обзоры и сравнения хостингов, VPS и регистраторов в Казахстане на основе строгих фактов.',
};

export default async function ReviewsCatalog() {
  const articles = await prisma.article.findMany({
    where: { status: 'published' },
    orderBy: { published_at: 'desc' },
  });

  return (
    <main className="container mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8">Обзоры и сравнения хостингов</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {articles.map((article) => (
          <Link key={article.id} href={`/reviews/${article.slug}`} className="block group">
            <div className="border border-slate-200 rounded-xl p-6 h-full shadow-sm hover:shadow-lg transition-shadow bg-white">
              <h2 className="text-2xl font-semibold mb-3 group-hover:text-blue-600 transition-colors">
                {article.title}
              </h2>
              <div className="text-slate-600 mb-4 line-clamp-3">
                {article.meta_description || 'Читайте подробный обзор и сравнение актуальных тарифов.'}
              </div>
              <div className="text-sm text-slate-400 mt-auto flex items-center justify-between">
                <span>{article.type === 'vps_review' ? 'Обзор VPS' : 'Обзор Хостинга'}</span>
                <span>{article.published_at?.toLocaleDateString('ru-RU')}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {articles.length === 0 && (
        <div className="text-center py-20 text-slate-500">
          <p className="text-xl">Пока нет опубликованных обзоров.</p>
          <p className="mt-2">Следите за обновлениями, мы скоро добавим новые материалы!</p>
        </div>
      )}
    </main>
  );
}
