import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query } from 'firebase/firestore';
import { Menu, X, Map, BookOpen, LineChart, Wind, Droplets, ArrowUpRight, ArrowDownRight, ArrowRight, Fish, MessageSquare } from 'lucide-react';
import { db } from '../../firebase';

interface ForumReport {
  id: string;
  author: string;
  content: string;
  timeAgo: string;
  depth: string;
  lureType: string;
  targetSpecies: string;
}

export default function Dashboard() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [forumReports, setForumReports] = useState<ForumReport[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isTriggering, setIsTriggering] = useState(false);
  const [triggerError, setTriggerError] = useState<string | null>(null);
  const githubToken = import.meta.env.VITE_GITHUB_TOKEN || '';

  const hourlyForecast = [
    { time: '06:00', temp: '+14°' },
    { time: '09:00', temp: '+16°' },
    { time: '12:00', temp: '+19°' },
    { time: '15:00', temp: '+21°' },
    { time: '18:00', temp: '+20°' },
    { time: '21:00', temp: '+17°' },
  ];

  async function handleRefreshData() {
    setIsTriggering(true);
    setTriggerError(null);

    try {
      const response = await fetch(
        'https://api.github.com/repos/dalesc219-netizen/ryba-parser/actions/workflows/scraper_cron.yml/dispatches',
        {
          method: 'POST',
          headers: {
            Authorization: `token ${githubToken}`,
            Accept: 'application/vnd.github+json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ ref: 'main' }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`GitHub Actions trigger failed: ${response.status} ${errorText}`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Неизвестная ошибка';
      setTriggerError(message);
      console.error('Ошибка запуска GitHub Actions:', error);
    } finally {
      setIsTriggering(false);
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function loadForumReports() {
      setIsLoading(true);

      try {
        const forumReportsSnapshot = await getDocs(query(collection(db, 'forum_reports')));

        if (!isMounted) {
          return;
        }

        const loadedReports: ForumReport[] = forumReportsSnapshot.docs.map((doc) => {
          const data = doc.data() as Record<string, unknown>;

          const depthValue = data.depth_m;
          const normalizedDepth =
            typeof depthValue === 'number'
              ? `${depthValue}м`
              : typeof depthValue === 'string' && depthValue.trim().length > 0
              ? depthValue
              : 'Нет данных';

          return {
            id: doc.id,
            author: typeof data.author === 'string' && data.author.trim() ? data.author : 'Неизвестный',
            content: typeof data.content === 'string' && data.content.trim() ? data.content : 'Нет описания',
            timeAgo: typeof data.time_ago === 'string' && data.time_ago.trim() ? data.time_ago : 'Свежий отчет',
            depth: normalizedDepth,
            lureType: typeof data.lure_type === 'string' && data.lure_type.trim() ? data.lure_type : 'Нет данных',
            targetSpecies:
              typeof data.target_species === 'string' && data.target_species.trim() ? data.target_species : 'Нет данных',
          };
        });

        setForumReports(loadedReports);
      } catch (error) {
        console.error('Ошибка загрузки отчетов форума:', error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadForumReports();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-teal-950 text-slate-300 relative overflow-hidden flex flex-col animate-in fade-in duration-700">

      <header className="flex justify-between items-center p-6 border-b border-teal-800/50">
        <div className="w-7" />
        <h1 className="text-xl font-medium tracking-widest text-teal-50">ПРОГНОЗ</h1>
        <button onClick={() => setIsDrawerOpen(true)} className="text-teal-400 hover:text-teal-300 transition-colors">
          <Menu size={28} strokeWidth={1.5} />
        </button>
      </header>

      <main className="flex-1 p-6 flex flex-col gap-6 max-w-3xl mx-auto w-full">

        {/* БЛОК 1: Погода */}
        <div className="bg-teal-900/40 backdrop-blur-md rounded-xl border border-teal-700/30 p-5 flex flex-col gap-6">
          <div className="flex justify-between items-start">
            <h2 className="text-teal-100 font-medium tracking-wide">Легково</h2>
            <span className="text-xs font-medium text-teal-400 bg-teal-400/10 px-2 py-1 rounded-md">5-7 Июня</span>
          </div>
          <div className="grid grid-cols-2 gap-4 items-center">
            <div className="flex flex-col justify-center">
              <span className="text-5xl font-light text-teal-50">+18°</span>
              <div className="flex items-center gap-3 mt-3 text-sm text-teal-400/80">
                <span className="flex items-center gap-1"><Wind size={14} /> 4 м/с</span>
                <span className="flex items-center gap-1"><Droplets size={14} /> 65%</span>
              </div>
            </div>
            <div className="flex flex-col items-end justify-center">
              <span className="text-[10px] uppercase tracking-wider text-teal-500 mb-2">Давление (мм рт. ст.)</span>
              <svg viewBox="0 0 100 40" className="w-full h-16 overflow-visible">
                <path d="M0,25 C30,25 40,5 70,10 S100,20 100,20" fill="none" stroke="currentColor" strokeWidth="1" className="text-teal-400" />
                <circle cx="100" cy="20" r="2" fill="currentColor" className="text-teal-400" />
              </svg>
              <span className="text-sm font-medium text-teal-100 mt-2 flex items-center gap-1">
                752 <ArrowUpRight size={14} className="text-emerald-400" />
              </span>
            </div>
          </div>
          <div className="flex gap-5 overflow-x-auto snap-x pb-2 scrollbar-hide border-t border-teal-800/30 pt-4 mt-2">
            {hourlyForecast.map((hour, idx) => (
              <div key={idx} className="snap-start flex flex-col items-center gap-2 min-w-[3rem]">
                <span className="text-xs text-teal-500">{hour.time}</span>
                <div className="w-1.5 h-1.5 rounded-full bg-teal-600"></div>
                <span className="text-sm font-medium text-teal-100">{hour.temp}</span>
              </div>
            ))}
          </div>
        </div>

        {/* БЛОК 2: Матрица */}
        <div className="bg-teal-900/40 backdrop-blur-md rounded-xl border border-teal-700/30 overflow-hidden">
          <div className="p-4 border-b border-teal-700/30">
            <h2 className="text-teal-100 font-medium tracking-wide">Прогноз активности</h2>
          </div>
          <div className="w-full overflow-x-auto pb-4">
            <table className="w-full min-w-[500px] text-sm text-left">
              <thead className="text-xs text-teal-500 border-b border-teal-800/50 uppercase tracking-wider bg-teal-950/20">
                <tr>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Вид</th>
                  <th className="py-3 px-2 font-medium text-center whitespace-nowrap">Утро</th>
                  <th className="py-3 px-2 font-medium text-center whitespace-nowrap">День</th>
                  <th className="py-3 px-2 font-medium text-center whitespace-nowrap">Вечер</th>
                  <th className="py-3 px-4 font-medium text-center whitespace-nowrap">Тренд</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal-800/30">
                <tr className="text-slate-300 hover:bg-teal-800/20 transition-colors">
                  <td className="py-3 px-4 flex items-center gap-2 font-medium whitespace-nowrap"><Fish size={16} className="text-teal-500" strokeWidth={1.5} /> Судак</td>
                  <td className="py-3 px-2 text-center text-emerald-400 whitespace-nowrap">Отлично</td>
                  <td className="py-3 px-2 text-center text-rose-400 whitespace-nowrap">Слабо</td>
                  <td className="py-3 px-2 text-center text-amber-400 whitespace-nowrap">Средне</td>
                  <td className="py-3 px-4 whitespace-nowrap"><ArrowUpRight size={18} className="mx-auto text-emerald-400" /></td>
                </tr>
                <tr className="text-slate-300 hover:bg-teal-800/20 transition-colors">
                  <td className="py-3 px-4 flex items-center gap-2 font-medium whitespace-nowrap"><Fish size={16} className="text-teal-500" strokeWidth={1.5} /> Окунь</td>
                  <td className="py-3 px-2 text-center text-emerald-400 whitespace-nowrap">Активно</td>
                  <td className="py-3 px-2 text-center text-emerald-400 whitespace-nowrap">Активно</td>
                  <td className="py-3 px-2 text-center text-amber-400 whitespace-nowrap">Средне</td>
                  <td className="py-3 px-4 whitespace-nowrap"><ArrowRight size={18} className="mx-auto text-amber-400" /></td>
                </tr>
                <tr className="text-slate-300 hover:bg-teal-800/20 transition-colors">
                  <td className="py-3 px-4 flex items-center gap-2 font-medium whitespace-nowrap"><Fish size={16} className="text-teal-500" strokeWidth={1.5} /> Щука</td>
                  <td className="py-3 px-2 text-center text-amber-400 whitespace-nowrap">Средне</td>
                  <td className="py-3 px-2 text-center text-rose-400 whitespace-nowrap">Слабо</td>
                  <td className="py-3 px-2 text-center text-rose-400 whitespace-nowrap">Слабо</td>
                  <td className="py-3 px-4 whitespace-nowrap"><ArrowDownRight size={18} className="mx-auto text-rose-400" /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* БЛОК 3: Форум (Сводка с водоема) */}
        <div className="bg-teal-900/40 backdrop-blur-md rounded-xl border border-teal-700/30 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-teal-700/30 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <MessageSquare size={18} className="text-teal-500" />
              <h2 className="text-teal-100 font-medium tracking-wide">Сводка с водоема</h2>
            </div>
            <button
              type="button"
              onClick={handleRefreshData}
              disabled={isTriggering}
              className="bg-teal-800/80 hover:bg-teal-700 text-teal-100 text-xs font-medium px-3 py-1.5 border border-teal-600/40 transition-colors uppercase tracking-wider"
            >
              {isTriggering ? 'ЗАПУСК...' : 'ОБНОВИТЬ ДАННЫЕ'}
            </button>
          </div>
          {triggerError ? (
            <div className="px-4 pb-3 text-xs text-rose-300">{triggerError}</div>
          ) : null}
          <div className="p-4 flex flex-nowrap overflow-x-auto snap-x gap-4 scrollbar-hide pb-5">
            {isLoading ? (
              Array.from({ length: 2 }, (_, index) => (
                <div key={index} className="bg-teal-950/50 rounded-lg border border-teal-800/50 min-w-[85vw] sm:min-w-[300px] flex-shrink-0 snap-start flex flex-col p-4 animate-pulse">
                  <div className="h-10 rounded-xl bg-teal-800/30 mb-4" />
                  <div className="h-24 rounded-xl bg-teal-800/30 mb-4" />
                  <div className="grid grid-cols-3 gap-2 text-xs text-teal-500 text-center">
                    <div className="h-4 rounded-xl bg-teal-800/30" />
                    <div className="h-4 rounded-xl bg-teal-800/30" />
                    <div className="h-4 rounded-xl bg-teal-800/30" />
                  </div>
                </div>
              ))
            ) : forumReports && forumReports.length > 0 ? (
              forumReports.map((report) => {
                const author = report.author || 'Рыболов';
                const content = report.content || 'Текст отчета пуст...';
                const timeAgo = (report as any).time_ago || report.timeAgo || 'Недавно';
                const location = (report as any).location || 'Рыбинское море';
                const target = report.targetSpecies || (report as any).target_species || 'Разная рыба';
                const depth = report.depth || (report as any).depth_m || 'Поливы';
                const avatarLetter = author.substring(0, 2).toUpperCase();

                return (
                  <div key={report.id} className="bg-teal-950/50 rounded-lg border border-teal-800/50 min-w-[85vw] sm:min-w-[300px] flex-shrink-0 snap-start flex flex-col hover:bg-teal-800/30 hover:border-teal-500/50 transition-colors">
                    <div className="p-4 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-teal-800 flex items-center justify-center text-teal-400 font-medium text-xs">
                        {avatarLetter}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-teal-100">{author}</div>
                        <div className="text-xs text-teal-500/70">{timeAgo}</div>
                      </div>
                    </div>
                    <div className="px-4 pb-4 flex-1">
                      <p className="text-sm text-slate-300 leading-relaxed">{content}</p>
                    </div>
                    <div className="border-t border-teal-800/50 px-4 py-3 grid grid-cols-3 gap-2 text-xs text-teal-500 text-center">
                      <div>{location}</div>
                      <div>{depth}</div>
                      <div>{target}</div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="bg-teal-950/50 rounded-lg border border-teal-800/50 min-w-[85vw] sm:min-w-[300px] flex-shrink-0 snap-start flex items-center justify-center p-6 text-sm text-teal-100">
                Обновление ленты отчетов...
              </div>
            )}
          </div>
        </div>

      </main>

      {/* Drawer Overlay */}
      {isDrawerOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity" onClick={() => setIsDrawerOpen(false)} />
      )}

      {/* Drawer */}
      <div className={`fixed top-0 right-0 h-full w-64 bg-teal-900 border-l border-teal-700/30 z-50 transform transition-transform duration-300 ease-in-out shadow-2xl ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-6 flex justify-end">
          <button onClick={() => setIsDrawerOpen(false)} className="text-teal-400 hover:text-teal-300 transition-colors">
            <X size={28} strokeWidth={1.5} />
          </button>
        </div>
        <nav className="flex flex-col gap-6 p-6">
          <Link to="/" className="flex items-center gap-4 text-lg text-teal-100 hover:text-white transition-colors hover:bg-teal-800/30 p-2 rounded-lg" onClick={() => setIsDrawerOpen(false)}>
            <LineChart size={22} strokeWidth={1.5} /> Прогноз
          </Link>
          <Link to="/map" className="flex items-center gap-4 text-lg text-teal-100 hover:text-white transition-colors hover:bg-teal-800/30 p-2 rounded-lg" onClick={() => setIsDrawerOpen(false)}>
            <Map size={22} strokeWidth={1.5} /> Карта (Лоция)
          </Link>
          <Link to="/diary" className="flex items-center gap-4 text-lg text-teal-100 hover:text-white transition-colors hover:bg-teal-800/30 p-2 rounded-lg" onClick={() => setIsDrawerOpen(false)}>
            <BookOpen size={22} strokeWidth={1.5} /> Дневник
          </Link>
        </nav>
      </div>

    </div>
  );
}