import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white overflow-hidden font-sans">
      {/* Background gradients */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-600/20 blur-[120px]"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-600/20 blur-[120px]"></div>
      </div>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6">
        <div className="container mx-auto max-w-5xl text-center">
          <div className="inline-block px-4 py-1.5 mb-6 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium backdrop-blur-sm animate-pulse">
            Запущен первый прозрачный мониторинг в KZ 🚀
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-100 to-slate-400">
            HostRadar.<span className="text-blue-500">kz</span>
          </h1>
          
          <p className="text-lg md:text-2xl text-slate-400 mb-12 max-w-3xl mx-auto leading-relaxed">
            Самый честный мониторинг хостингов, VPS и регистраторов в Казахстане. 
            Никаких купленных рейтингов — только <span className="text-white font-semibold">сухие факты</span> и характеристики.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link 
              href="/vps" 
              className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-lg transition-all transform hover:scale-105 hover:shadow-[0_0_40px_rgba(37,99,235,0.4)]"
            >
              Сравнить VPS тарифы
            </Link>
            <Link 
              href="/reviews" 
              className="w-full sm:w-auto px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-lg border border-slate-700 transition-all transform hover:scale-105 hover:shadow-[0_0_40px_rgba(51,65,85,0.4)]"
            >
              Читать обзоры (AI)
            </Link>
          </div>
        </div>
      </section>

      {/* Stats/Glassmorphism Cards */}
      <section className="py-20 px-6 relative z-10">
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Card 1 */}
            <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 p-8 rounded-3xl hover:border-blue-500/50 transition-colors group">
              <div className="w-14 h-14 bg-blue-500/20 text-blue-400 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Автоматический парсинг</h3>
              <p className="text-slate-400 leading-relaxed">
                Наш робот ежедневно собирает цены и лимиты напрямую с сайтов провайдеров. Цены всегда актуальны до копейки, без человеческого фактора.
              </p>
            </div>

            {/* Card 2 */}
            <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 p-8 rounded-3xl hover:border-purple-500/50 transition-colors group">
              <div className="w-14 h-14 bg-purple-500/20 text-purple-400 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Умный анализ (DeepSeek)</h3>
              <p className="text-slate-400 leading-relaxed">
                Наши обзоры формируются ИИ исключительно на базе зафиксированных фактов. Никакой "воды", выдуманных преимуществ и скрытой рекламы.
              </p>
            </div>

            {/* Card 3 */}
            <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 p-8 rounded-3xl hover:border-green-500/50 transition-colors group">
              <div className="w-14 h-14 bg-green-500/20 text-green-400 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Никакого обмана</h3>
              <p className="text-slate-400 leading-relaxed">
                Ранжирование строится только на параметрах: цена за RAM, тип диска, лимиты. Победит сильнейший, а не тот, кто купил 1 место.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="py-20 px-6">
        <div className="container mx-auto max-w-4xl text-center bg-gradient-to-b from-blue-900/40 to-transparent border border-blue-900/50 rounded-3xl p-12 relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500 to-transparent"></div>
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Готовы найти лучший сервер?</h2>
          <p className="text-slate-400 mb-8 text-lg">Сравните тарифы от казахстанских провайдеров в реальном времени.</p>
          <Link href="/vps" className="inline-block px-10 py-4 bg-white text-black rounded-xl font-bold text-lg hover:bg-slate-200 transition-colors">
            Перейти к таблице
          </Link>
        </div>
      </section>
    </main>
  );
}
