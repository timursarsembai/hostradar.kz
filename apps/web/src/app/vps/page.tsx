import { getVpsPlans } from '@/modules/vps/service';
import VpsTable from './VpsTable';

export const metadata = {
  title: 'VPS-хостинг | HostRadar',
  description: 'Сравнение тарифов на виртуальные серверы в Казахстане',
};

export default async function VpsCatalog() {
  const plans = await getVpsPlans();

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white pt-24 pb-20 px-6 font-sans">
      {/* Background gradients */}
      <div className="absolute top-0 left-0 w-full h-[500px] overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-50%] left-[20%] w-[50%] h-[100%] rounded-full bg-blue-600/10 blur-[120px]"></div>
      </div>

      <div className="container mx-auto max-w-6xl">
        <div className="mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            Сравнение <span className="text-blue-500">VPS</span>
          </h1>
          <p className="text-slate-400 text-lg">
            Сравните цены и характеристики виртуальных серверов от ведущих хостинг-провайдеров Казахстана. Данные обновляются ежедневно.
          </p>
        </div>

        <VpsTable initialPlans={plans} />
      </div>
    </main>
  );
}
