import { useState } from 'react';
import { Menu, X, ArrowUp, ArrowRight, ArrowDown, Fish, Activity, Wind, Droplet, CloudRain, Thermometer, MessageSquare, User, Clock } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Прогноз' },
  { to: '/map', label: 'Карта (Лоция)' },
  { to: '/diary', label: 'Дневник' }
];

export function Dashboard() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen w-full bg-teal-950 text-slate-300 animate-fade-in">
      <div className="relative min-h-screen flex flex-col">
        <header className="sticky top-0 z-20 border-b border-slate-800/60 bg-slate-950/95 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
            <div className="w-10" />
            <h1 className="text-lg font-semibold uppercase tracking-[0.28em] text-slate-100">ПРОГНОЗ</h1>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-800/80 bg-slate-900/80 text-slate-100 transition hover:bg-slate-800/90"
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 pb-6 pt-6">
          <div className="mx-auto grid max-w-6xl gap-4">
            <section className="rounded-xl border border-teal-700/30 bg-teal-900/40 backdrop-blur-md p-6">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-4 lg:flex-row">
                  <div className="flex-1 rounded-3xl border border-teal-700/30 bg-slate-950/40 p-5">
                    <div className="flex items-center justify-between text-sm text-slate-400 uppercase tracking-[0.35em]">
                      <span>Легково</span>
                      <span>5-7 Июня</span>
                    </div>
                    <div className="mt-6 flex flex-col gap-3">
                      <div className="text-6xl font-semibold text-slate-100">+18°</div>
                      <div className="grid grid-cols-2 gap-3 text-sm text-slate-300">
                        <div className="flex items-center gap-2 rounded-2xl bg-slate-950/70 p-3">
                          <Wind size={18} className="text-teal-300" />
                          <span>Ветер 4 м/с</span>
                        </div>
                        <div className="flex items-center gap-2 rounded-2xl bg-slate-950/70 p-3">
                          <Droplet size={18} className="text-sky-300" />
                          <span>Влажность 72%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 rounded-3xl border border-teal-700/30 bg-slate-950/40 p-5">
                    <div className="flex items-center justify-between text-sm text-slate-400 uppercase tracking-[0.35em]">
                      <span>Давление</span>
                      <span className="text-slate-300">1014 мм</span>
                    </div>
                    <div className="mt-6 relative h-40 overflow-hidden rounded-3xl bg-slate-900/50">
                      <svg viewBox="0 0 220 96" className="absolute inset-0 h-full w-full p-2">
                        <path d="M14 70 C44 60 68 40 98 48 C128 56 152 38 182 46 C198 50 210 44 214 40"
                          stroke="rgba(148,163,184,0.65)"
                          strokeWidth="1"
                          fill="none"
                          strokeLinecap="round"
                        />
                        <circle cx="14" cy="70" r="2" fill="#5eead4" />
                        <circle cx="98" cy="48" r="2" fill="#5eead4" />
                        <circle cx="182" cy="46" r="2" fill="#5eead4" />
                      </svg>
                      <div className="absolute inset-x-0 bottom-0 px-4 pb-4 text-xs text-slate-400">
                        <div className="flex justify-between">
                          <span>00:00</span>
                          <span>06:00</span>
                          <span>12:00</span>
                          <span>18:00</span>
                          <span>24:00</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-4 text-sm uppercase tracking-[0.35em] text-slate-400">24 Часа</div>
                  <div className="-mx-3 overflow-x-auto snap-x hide-scrollbar px-3">
                    <div className="flex gap-3 min-w-max">
                      {[
                        { time: '00:00', temp: '+14°', icon: CloudRain },
                        { time: '03:00', temp: '+13°', icon: CloudRain },
                        { time: '06:00', temp: '+15°', icon: CloudRain },
                        { time: '09:00', temp: '+17°', icon: Thermometer },
                        { time: '12:00', temp: '+18°', icon: Thermometer },
                        { time: '15:00', temp: '+19°', icon: Thermometer },
                        { time: '18:00', temp: '+17°', icon: CloudRain },
                        { time: '21:00', temp: '+16°', icon: CloudRain }
                      ].map((item) => {
                        const Icon = item.icon;
                        return (
                          <div key={item.time} className="snap-start rounded-3xl border border-teal-700/30 bg-slate-950/50 p-4 text-center min-w-[88px]">
                            <div className="text-xs uppercase tracking-[0.28em] text-slate-400">{item.time}</div>
                            <div className="my-3 flex items-center justify-center text-teal-200">
                              <Icon size={20} />
                            </div>
                            <div className="text-base font-semibold text-slate-100">{item.temp}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-teal-700/30 bg-teal-900/40 backdrop-blur-md p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Матрица</p>
                  <h2 className="text-xl font-semibold text-slate-100">Прогноз клёва</h2>
                </div>
                <div className="inline-flex items-center gap-2 rounded-2xl border border-teal-700/30 bg-slate-950/50 px-3 py-2 text-sm text-slate-300">
                  <Activity size={16} className="text-teal-300" />
                  Статус по времени
                </div>
              </div>

              <div className="overflow-x-auto">
                <div className="min-w-[28rem] grid grid-cols-[1.6fr_repeat(4,minmax(6rem,1fr))] gap-px rounded-3xl border border-teal-700/30 bg-teal-900/30 text-sm text-slate-300">
                  <div className="bg-slate-950/60 p-4 font-semibold text-slate-100">Вид</div>
                  <div className="bg-slate-950/60 p-4 text-center uppercase tracking-[0.35em] text-slate-400">Утро</div>
                  <div className="bg-slate-950/60 p-4 text-center uppercase tracking-[0.35em] text-slate-400">День</div>
                  <div className="bg-slate-950/60 p-4 text-center uppercase tracking-[0.35em] text-slate-400">Вечер</div>
                  <div className="bg-slate-950/60 p-4 text-center uppercase tracking-[0.35em] text-slate-400">Тренд</div>

                  {[
                    { species: 'Щука', icon: Fish, cells: ['good', 'medium', 'poor'], trend: 'up' },
                    { species: 'Окунь', icon: Fish, cells: ['medium', 'good', 'medium'], trend: 'right' },
                    { species: 'Судак', icon: Fish, cells: ['poor', 'medium', 'good'], trend: 'down' }
                  ].map((row) => (
                    <div key={row.species} className="contents">
                      <div className="bg-slate-950/60 p-4 flex items-center gap-3">
                        <row.icon size={18} className="text-teal-300" />
                        <span className="font-medium text-slate-100">{row.species}</span>
                      </div>
                      {row.cells.map((status, index) => {
                        const mapping = {
                          good: { label: 'Хорошо', icon: ArrowUp, color: 'text-emerald-400' },
                          medium: { label: 'Средне', icon: ArrowRight, color: 'text-amber-400' },
                          poor: { label: 'Слабо', icon: ArrowDown, color: 'text-rose-400' }
                        }[status as 'good' | 'medium' | 'poor'];
                        const CellIcon = mapping.icon;
                        return (
                          <div key={`${row.species}-${index}`} className="bg-slate-950/40 p-4 text-center">
                            <div className={`mx-auto inline-flex items-center gap-2 text-sm font-semibold ${mapping.color}`}>
                              <CellIcon size={16} />
                              {mapping.label}
                            </div>
                          </div>
                        );
                      })}
                      <div className="bg-slate-950/40 p-4 text-center">
                        <div className="mx-auto inline-flex items-center gap-2 text-sm font-semibold text-slate-100">
                          {row.trend === 'up' ? <ArrowUp size={16} className="text-emerald-400" /> : row.trend === 'right' ? <ArrowRight size={16} className="text-amber-400" /> : <ArrowDown size={16} className="text-rose-400" />}
                          <span>{row.trend === 'up' ? 'Рост' : row.trend === 'right' ? 'Стабильно' : 'Падение'}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-teal-700/30 bg-teal-900/40 backdrop-blur-md p-6">
              <div className="flex items-center justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Сводка с водоема</p>
                  <div className="mt-2 flex items-center gap-2 text-xl font-semibold text-slate-100">
                    <MessageSquare size={18} className="text-teal-300" />
                    Сводка с водоема
                  </div>
                </div>
              </div>

              <div className="-mx-3 overflow-x-auto snap-x hide-scrollbar px-3 pb-2">
                <div className="flex gap-4 min-w-max">
                  {[
                    {
                      author: 'IvanFisher',
                      time: '2 ч. назад',
                      text: 'Вчера с утра отличный выход судака на джиг. Глубина 8-10 метров.',
                      depth: '8-10м',
                      method: 'Джиг',
                      fish: 'Судак'
                    },
                    {
                      author: 'Rybak52',
                      time: '1 ч. назад',
                      text: 'Много мелкого окуня, стоит плотными стаями на бровке 3-5м.',
                      depth: '3-5м',
                      method: 'Джиг',
                      fish: 'Окунь'
                    },
                    {
                      author: 'Dmitriy',
                      time: '40 мин. назад',
                      text: 'Рекомендуют джиг на свалах, судак активен на глубине 9-12м.',
                      depth: '9-12м',
                      method: 'Джиг',
                      fish: 'Судак'
                    }
                  ].map((report) => (
                    <div key={report.author + report.time} className="snap-start min-w-[280px] rounded-3xl border border-teal-800/50 bg-teal-950/50 p-5 transition-colors duration-200 hover:bg-teal-800/30 hover:border-teal-500/50">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/70 text-teal-300">
                          <User size={16} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-100">{report.author}</p>
                          <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                            <Clock size={12} />
                            <span>{report.time}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 text-sm leading-relaxed text-slate-300">
                        {report.text}
                      </div>

                      <div className="mt-5 border-t border-teal-800/50 pt-4 text-xs text-slate-400">
                        <div className="grid grid-cols-3 gap-3 text-center">
                          <div className="rounded-2xl bg-slate-950/60 px-2 py-2">
                            <div className="text-[10px] uppercase tracking-[0.35em] text-slate-500">Глубина</div>
                            <div className="mt-1 text-sm text-teal-200">{report.depth}</div>
                          </div>
                          <div className="rounded-2xl bg-slate-950/60 px-2 py-2">
                            <div className="text-[10px] uppercase tracking-[0.35em] text-slate-500">Метод</div>
                            <div className="mt-1 text-sm text-teal-200">{report.method}</div>
                          </div>
                          <div className="rounded-2xl bg-slate-950/60 px-2 py-2">
                            <div className="text-[10px] uppercase tracking-[0.35em] text-slate-500">Рыба</div>
                            <div className="mt-1 text-sm text-teal-200">{report.fish}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </main>

        {drawerOpen && (
          <button
            type="button"
            className="fixed inset-0 z-30 bg-slate-950/70 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close drawer overlay"
          />
        )}

        <aside
          className={`fixed inset-y-0 right-0 z-40 w-[88vw] max-w-xs transform border-l border-slate-800/70 bg-slate-950/95 p-6 shadow-2xl transition duration-300 ease-out ${drawerOpen ? 'translate-x-0' : 'translate-x-full'}`}
          aria-hidden={!drawerOpen}
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Навигация</p>
              <h2 className="mt-2 text-xl font-semibold text-slate-100">Меню</h2>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-800/80 bg-slate-900/80 text-slate-100 transition hover:bg-slate-800/90"
              aria-label="Close navigation"
            >
              <X size={22} />
            </button>
          </div>

          <nav className="space-y-3">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setDrawerOpen(false)}
                className={({ isActive }) =>
                  `block rounded-3xl border px-4 py-4 text-base font-medium transition-colors duration-200 ${isActive ? 'bg-teal-800 text-teal-100 border-teal-600' : 'border border-slate-800/70 text-slate-300 hover:bg-teal-800/30 hover:border-teal-500/50 hover:text-slate-100'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>
      </div>
    </div>
  );
}
