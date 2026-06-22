import { getArticle } from '@/modules/editorial/fact-bundle.service';
import { approveArticleAction } from '../../actions';
import { notFound } from 'next/navigation';

export default async function ReviewArticle({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const article = await getArticle(id);
  
  if (!article) notFound();

  const latestVersion = article.versions[0];
  const bundle = article.fact_bundles[0];

  return (
    <div className="container mx-auto p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Review: {article.title}</h1>
          <div className="text-slate-500">Статус: {article.status}</div>
        </div>
        
        {article.status === 'pending_review' && (
          <form action={approveArticleAction.bind(null, article.id)}>
            <button className="px-6 py-2 bg-green-600 text-white rounded font-medium hover:bg-green-700 transition">
              Утвердить (Approve)
            </button>
          </form>
        )}
        
        {article.status === 'approved' && (
          <form action={async () => {
            'use server';
            const { publishArticleAction } = await import('../../actions');
            await publishArticleAction(article.id);
          }}>
            <button className="px-6 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 transition">
              Опубликовать (Publish)
            </button>
          </form>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Facts */}
        <div className="border rounded-lg bg-white shadow-sm flex flex-col h-[70vh]">
          <div className="p-4 border-b bg-slate-50 font-semibold text-sm text-slate-700">
            Источник: Fact Bundle (неизменяемый слепок данных)
          </div>
          <div className="p-4 overflow-y-auto flex-1 bg-slate-900 text-green-400 font-mono text-sm">
            <pre>{JSON.stringify(bundle?.facts, null, 2)}</pre>
          </div>
        </div>

        {/* Right: LLM Output */}
        <div className="border rounded-lg bg-white shadow-sm flex flex-col h-[70vh]">
          <div className="p-4 border-b bg-slate-50 font-semibold flex justify-between items-center">
            <span className="text-sm text-slate-700">Сгенерированный черновик</span>
            <span className="text-xs font-normal text-slate-500 bg-slate-200 px-2 py-1 rounded">
              Версия {latestVersion?.version_number || 1}
            </span>
          </div>
          <div className="p-6 overflow-y-auto flex-1 prose max-w-none text-slate-800">
            <div className="whitespace-pre-wrap">{latestVersion?.markdown}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
