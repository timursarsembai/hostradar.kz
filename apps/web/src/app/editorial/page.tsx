import { getArticles } from '@/modules/editorial/fact-bundle.service';
import Link from 'next/link';

export default async function EditorialDashboard() {
  const articles = await getArticles();

  return (
    <div className="container mx-auto p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Редакция</h1>
        <Link href="/editorial/new" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          Сгенерировать статью
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow border overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="p-4 text-left font-medium text-slate-500">Название</th>
              <th className="p-4 text-left font-medium text-slate-500">Тип</th>
              <th className="p-4 text-left font-medium text-slate-500">Статус</th>
              <th className="p-4 text-left font-medium text-slate-500">Дата</th>
              <th className="p-4 text-left font-medium text-slate-500">Действие</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {articles.map(article => (
              <tr key={article.id} className="hover:bg-slate-50">
                <td className="p-4 font-medium">{article.title}</td>
                <td className="p-4">{article.type}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-sm ${
                    article.status === 'approved' ? 'bg-green-100 text-green-800' :
                    article.status === 'pending_review' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-slate-100 text-slate-800'
                  }`}>
                    {article.status}
                  </span>
                </td>
                <td className="p-4 text-sm text-slate-500">{article.created_at.toLocaleDateString('ru-RU')}</td>
                <td className="p-4">
                  <Link href={`/editorial/review/${article.id}`} className="text-blue-600 hover:underline">
                    Проверить
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {articles.length === 0 && (
          <div className="p-8 text-center text-slate-500">Нет созданных статей.</div>
        )}
      </div>
    </div>
  );
}
