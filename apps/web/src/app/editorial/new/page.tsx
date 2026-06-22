import { getVpsPlans } from '@/modules/vps/service';
import { generateNewReviewAction } from '../actions';

export default async function NewArticle() {
  const plans = await getVpsPlans();

  return (
    <div className="container mx-auto p-8 max-w-2xl">
      <h1 className="text-3xl font-bold mb-8">Создание обзора</h1>
      
      <form action={generateNewReviewAction} className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">Название статьи</label>
          <input name="title" required className="w-full p-2 border rounded" placeholder="Например: Сравнение VPS от PS.kz" />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-2">Тип</label>
          <select name="type" className="w-full p-2 border rounded">
            <option value="vps_review">Обзор VPS</option>
            <option value="shared_review">Обзор Shared Хостинга</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Выберите тарифы для обзора (формирование FactBundle)</label>
          <div className="space-y-2 max-h-64 overflow-y-auto border p-4 rounded bg-slate-50">
            {plans.map((plan: any) => (
              <label key={plan.id} className="flex items-center space-x-3">
                <input type="checkbox" name="planIds" value={plan.id} className="w-4 h-4" />
                <span>{plan.provider} - {plan.name} ({plan.price?.amount} {plan.price?.currency})</span>
              </label>
            ))}
          </div>
        </div>

        <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded font-medium hover:bg-blue-700">
          Собрать факты и запустить AI
        </button>
      </form>
    </div>
  );
}
