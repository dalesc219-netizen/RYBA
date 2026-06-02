import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query } from 'firebase/firestore';
import { Menu, X, Map, BookOpen, LineChart, Wind, Droplets, ArrowUpRight, ArrowDownRight, ArrowRight, Fish, MessageSquare, Cloud, CloudRain, CloudDrizzle, Sun } from 'lucide-react';
import { db } from '../../firebase';

interface ForumReport {
  id: string;
  author: string;
  content: string;
  timeAgo: string;
  depth: string;
  lureType: string;
  targetSpecies: string;
  location?: string;
  rawTimeAgo?: string;
  timestamp?: string;
  water_modifier?: number;
  water_status?: string;
}

const staleKeywords = ['лед', 'лёд', 'бурить', 'лунка', 'мороз', 'снегоход'];

function normalizeAuthor(author?: unknown) {
  if (typeof author !== 'string') {
    return 'Рыболов';
  }

  const cleaned = author.trim();
  if (!cleaned || /[^\p{L}\p{N}\s]/u.test(cleaned) || cleaned.length > 40) {
    return 'Рыболов';
  }

  return cleaned;
}

function parseReportDate(value?: unknown) {
  if (typeof value !== 'string') {
    return null;
  }

  const normalized = value.toLowerCase().trim();
  if (!normalized) {
    return null;
  }

  if (/сегодня/.test(normalized)) {
    return new Date();
  }

  if (/вчера/.test(normalized)) {
    const date = new Date();
    date.setDate(date.getDate() - 1);
    return date;
  }

  const dateMatch = normalized.match(/(\d{1,2})\s*(июня|июнь|jun)(?:\s*(\d{4}))?/i);
  if (dateMatch) {
    const day = Number(dateMatch[1]);
    const year = dateMatch[3] ? Number(dateMatch[3]) : 2026;
    return new Date(year, 5, day);
  }

  if (/\d{1,2}:\d{2}/.test(normalized)) {
    return new Date();
  }

  return null;
}

function getReportTimeLabel(report: ForumReport) {
  const parsedFromTimeAgo = parseReportDate(report.timeAgo);
  const parsedFromTimestamp = parseReportDate(report.timestamp);
  const date = parsedFromTimeAgo || parsedFromTimestamp;

  if (date) {
    return date.toLocaleString('ru-RU', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return report.timeAgo || 'Недавно';
}

function getReportDate(report: ForumReport) {
  const parsed = parseReportDate(report.timestamp) || parseReportDate(report.timeAgo);
  return parsed || new Date(0);
}

function adjustScoreByWaterStatus(baseScore: number, species: string, reports: ForumReport[]) {
  if (!reports || reports.length === 0) return Math.min(5, Math.max(1, baseScore));

  // Sort by parsed date descending and take top 3
  const sorted = [...reports].sort((a, b) => getReportDate(b).getTime() - getReportDate(a).getTime());
  const top = sorted.slice(0, 3);

  // Extract modifiers, default to 0 if missing
  const modifiers = top.map((r) => r.water_modifier || 0).filter((m) => m !== 0);

  if (modifiers.length === 0) return Math.min(5, Math.max(1, baseScore));

  // Use the max modifier (most significant effect)
  const modifier = Math.max(...modifiers.map(Math.abs)) * (modifiers.some((m) => m < 0) ? -1 : 1);

  let adjusted = baseScore;

  if (modifier < 0) {
    // Water drop: ALL species lose points
    adjusted = baseScore + modifier;
  } else if (modifier > 0) {
    // Positive modifier (flow/current)
    if (species === 'Судак') {
      adjusted = baseScore + modifier;
    } else if (species === 'Окунь') {
      adjusted = baseScore - 1;
    } else {
      adjusted = baseScore;
    }
  }

  return Math.min(5, Math.max(1, adjusted));
}

function getScoreClass(score: number) {
  if (score >= 4) return 'text-emerald-400';
  if (score === 3) return 'text-amber-400';
  return 'text-rose-400';
}

function isRecentReport(report: ForumReport) {
  const lower = [report.author, report.content, report.timeAgo, report.depth, report.lureType, report.targetSpecies]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  // Keep strict winter-word exclusion only
  if (staleKeywords.some((keyword) => lower.includes(keyword))) {
    return false;
  }

  // Otherwise include historical data for testing and visibility
  return true;
}

export default function Dashboard() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [forumReports, setForumReports] = useState<ForumReport[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isTriggering, setIsTriggering] = useState(false);
  const [triggerError, setTriggerError] = useState<string | null>(null);
  const githubToken = import.meta.env.VITE_GITHUB_TOKEN || '';

  const hourlyForecast = [
    { time: '06:00', temp: '+14°', precipitation: 10, icon: 'cloud' },
    { time: '09:00', temp: '+16°', precipitation: 25, icon: 'drizzle' },
    { time: '12:00', temp: '+19°', precipitation: 5, icon: 'sun' },
    { time: '15:00', temp: '+21°', precipitation: 0, icon: 'sun' },
    { time: '18:00', temp: '+20°', precipitation: 40, icon: 'rain' },
    { time: '21:00', temp: '+17°', precipitation: 15, icon: 'cloud' },
  ];

  const baseForecast = {
    'Судак': { morning: 5, day: 2, evening: 3 },
    'Окунь': { morning: 4, day: 4, evening: 3 },
    'Щука': { morning: 3, day: 2, evening: 2 },
  } as const;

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

        const loadedReports: ForumReport[] = forumReportsSnapshot.docs
          .map((doc) => {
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
              author: normalizeAuthor(data.author),
              content: typeof data.content === 'string' && data.content.trim() ? data.content : 'Нет описания',
              timeAgo: typeof data.time_ago === 'string' && data.time_ago.trim() ? data.time_ago : 'Свежий отчет',
              rawTimeAgo: typeof data.time_ago === 'string' ? data.time_ago : undefined,
              timestamp: typeof data.timestamp === 'string' ? data.timestamp : undefined,
              location: typeof data.location === 'string' && data.location.trim() ? data.location : 'Рыбинское море',
              depth: normalizedDepth,
              lureType: typeof data.lure_type === 'string' && data.lure_type.trim() ? data.lure_type : 'Нет данных',
              targetSpecies:
                typeof data.target_species === 'string' && data.target_species.trim() ? data.target_species : 'Нет данных',
              water_modifier: typeof data.water_modifier === 'number' ? data.water_modifier : 0,
              water_status: typeof data.water_status === 'string' && data.water_status.trim() ? data.water_status : undefined,
            };
          })
          .filter(isRecentReport);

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
        <div className="bg-teal-900/40 backdrop-blur-md rounded-xl border border-teal-700/30 p-5 flex flex-col gap-6 animate-fadeIn shadow-lg shadow-teal-500/0 hover:shadow-teal-500/10 transition-all duration-500">
          <div className="flex justify-between items-start">
            <h2 className="text-teal-100 font-medium tracking-wide animate-fadeIn">Легково</h2>
            <span className="text-xs font-medium text-teal-400 bg-teal-400/10 px-2 py-1 rounded-md animate-fadeIn" style={{ animationDelay: '50ms' }}>5-7 Июня</span>
          </div>
          <div className="grid grid-cols-2 gap-4 items-center">
            <div className="flex flex-col justify-center">
              <span className="text-5xl font-light text-teal-50 animate-fadeIn">+18°</span>
              <div className="flex items-center gap-3 mt-3 text-sm text-teal-400/80 animate-fadeIn" style={{ animationDelay: '100ms' }}>
                <span className="flex items-center gap-1 transition-all duration-300 hover:text-teal-300 hover:scale-110"><Wind size={14} /> 4 м/с</span>
                <span className="flex items-center gap-1 transition-all duration-300 hover:text-blue-300 hover:scale-110"><Droplets size={14} /> 65%</span>
              </div>
            </div>
            <div className="flex flex-col items-end justify-center">
              <span className="text-[10px] uppercase tracking-wider text-teal-500 mb-2">Давление (мм рт. ст.)</span>
              <svg viewBox="0 0 100 40" className="w-full h-16 overflow-visible animate-fadeIn" style={{ animationDelay: '150ms' }}>
                <path d="M0,25 C30,25 40,5 70,10 S100,20 100,20" fill="none" stroke="currentColor" strokeWidth="1" className="text-teal-400 transition-all duration-300 hover:stroke-teal-300" />
                <circle cx="100" cy="20" r="2" fill="currentColor" className="text-teal-400 transition-all duration-300 hover:r-3" />
              </svg>
              <span className="text-sm font-medium text-teal-100 mt-2 flex items-center gap-1 animate-fadeIn transition-all duration-300 hover:text-emerald-400 hover:scale-110 cursor-default" style={{ animationDelay: '200ms' }}>
                752 <ArrowUpRight size={14} className="text-emerald-400" />
              </span>
            </div>
          </div>
          <div className="flex gap-5 overflow-x-auto snap-x pb-2 scrollbar-hide border-t border-teal-800/30 pt-4 mt-2">
            {hourlyForecast.map((hour, idx) => {
              const iconMap: Record<string, React.ReactNode> = {
                sun: <Sun size={20} className="text-yellow-400" strokeWidth={1.5} />,
                cloud: <Cloud size={20} className="text-teal-300" strokeWidth={1.5} />,
                drizzle: <CloudDrizzle size={20} className="text-blue-300" strokeWidth={1.5} />,
                rain: <CloudRain size={20} className="text-blue-400" strokeWidth={1.5} />,
              };
              
              return (
                <div
                  key={idx}
                  className="snap-start flex flex-col items-center gap-2 min-w-[4.5rem] p-2.5 rounded-lg border border-teal-700/40 bg-teal-900/30 hover:bg-teal-800/40 hover:border-teal-500/60 transition-all duration-300 hover:shadow-lg hover:shadow-teal-500/20 cursor-pointer transform hover:scale-105 hover:-translate-y-1 animate-fadeIn"
                  style={{
                    animationDelay: `${idx * 50}ms`,
                  }}
                >
                  <span className="text-xs text-teal-500 font-medium">{hour.time}</span>
                  <div className="flex justify-center">
                    {iconMap[hour.icon] || iconMap.sun}
                  </div>
                  <span className="text-sm font-medium text-teal-100">{hour.temp}</span>
                  <div className="flex items-center gap-1 text-[10px] text-blue-400">
                    <Droplets size={12} />
                    <span>{hour.precipitation}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* БЛОК 2: Матрица */}
        <div className="bg-teal-900/40 backdrop-blur-md rounded-xl border border-teal-700/30 overflow-hidden animate-fadeIn shadow-lg shadow-teal-500/0 hover:shadow-teal-500/10 transition-all duration-500" style={{ animationDelay: '100ms' }}>
          <div className="p-4 border-b border-teal-700/30">
            <h2 className="text-teal-100 font-medium tracking-wide">Прогноз активности</h2>
          </div>
          <div className="w-full pb-2">
            <table className="w-full min-w-[420px] text-[13px] text-left">
              <thead className="text-[12px] text-teal-500 border-b border-teal-800/50 uppercase tracking-wider bg-teal-950/20">
                <tr>
                  <th className="py-2 px-3 font-medium whitespace-nowrap">Вид</th>
                  <th className="py-2 px-2 font-medium text-center whitespace-nowrap">Утро</th>
                  <th className="py-2 px-2 font-medium text-center whitespace-nowrap">День</th>
                  <th className="py-2 px-2 font-medium text-center whitespace-nowrap">Вечер</th>
                  <th className="py-2 px-3 font-medium text-center whitespace-nowrap">Тренд</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal-800/30">
                {(() => {
                  const sBase = baseForecast['Судак'];
                  const oBase = baseForecast['Окунь'];
                  const hBase = baseForecast['Щука'];

                  const sMorning = adjustScoreByWaterStatus(sBase.morning, 'Судак', forumReports);
                  const sDay = adjustScoreByWaterStatus(sBase.day, 'Судак', forumReports);
                  const sEvening = adjustScoreByWaterStatus(sBase.evening, 'Судак', forumReports);

                  const oMorning = adjustScoreByWaterStatus(oBase.morning, 'Окунь', forumReports);
                  const oDay = adjustScoreByWaterStatus(oBase.day, 'Окунь', forumReports);
                  const oEvening = adjustScoreByWaterStatus(oBase.evening, 'Окунь', forumReports);

                  const hMorning = adjustScoreByWaterStatus(hBase.morning, 'Щука', forumReports);
                  const hDay = adjustScoreByWaterStatus(hBase.day, 'Щука', forumReports);
                  const hEvening = adjustScoreByWaterStatus(hBase.evening, 'Щука', forumReports);

                  return (
                    <>
                      <tr className="text-slate-300 hover:bg-teal-800/20 transition-colors">
                        <td className="py-2 px-3 flex items-center gap-2 font-medium whitespace-nowrap"><Fish size={14} className="text-teal-500" strokeWidth={1.5} /> Судак</td>
                        <td className={`py-2 px-2 text-center whitespace-nowrap ${getScoreClass(sMorning)}`}>{sMorning}/5</td>
                        <td className={`py-2 px-2 text-center whitespace-nowrap ${getScoreClass(sDay)}`}>{sDay}/5</td>
                        <td className={`py-2 px-2 text-center whitespace-nowrap ${getScoreClass(sEvening)}`}>{sEvening}/5</td>
                        <td className="py-2 px-3 whitespace-nowrap"><ArrowUpRight size={16} className={`mx-auto ${getScoreClass(Math.max(sMorning, sDay, sEvening))}`} /></td>
                      </tr>

                      <tr className="text-slate-300 hover:bg-teal-800/20 transition-colors">
                        <td className="py-2 px-3 flex items-center gap-2 font-medium whitespace-nowrap"><Fish size={14} className="text-teal-500" strokeWidth={1.5} /> Окунь</td>
                        <td className={`py-2 px-2 text-center whitespace-nowrap ${getScoreClass(oMorning)}`}>{oMorning}/5</td>
                        <td className={`py-2 px-2 text-center whitespace-nowrap ${getScoreClass(oDay)}`}>{oDay}/5</td>
                        <td className={`py-2 px-2 text-center whitespace-nowrap ${getScoreClass(oEvening)}`}>{oEvening}/5</td>
                        <td className="py-2 px-3 whitespace-nowrap"><ArrowRight size={16} className={`mx-auto ${getScoreClass(Math.max(oMorning, oDay, oEvening))}`} /></td>
                      </tr>

                      <tr className="text-slate-300 hover:bg-teal-800/20 transition-colors">
                        <td className="py-2 px-3 flex items-center gap-2 font-medium whitespace-nowrap"><Fish size={14} className="text-teal-500" strokeWidth={1.5} /> Щука</td>
                        <td className={`py-2 px-2 text-center whitespace-nowrap ${getScoreClass(hMorning)}`}>{hMorning}/5</td>
                        <td className={`py-2 px-2 text-center whitespace-nowrap ${getScoreClass(hDay)}`}>{hDay}/5</td>
                        <td className={`py-2 px-2 text-center whitespace-nowrap ${getScoreClass(hEvening)}`}>{hEvening}/5</td>
                        <td className="py-2 px-3 whitespace-nowrap"><ArrowDownRight size={16} className={`mx-auto ${getScoreClass(Math.max(hMorning, hDay, hEvening))}`} /></td>
                      </tr>
                    </>
                  );
                })()}
              </tbody>
            </table>
          </div>
        </div>

        {/* БЛОК 3: Форум (Сводка с водоема) */}
        <div className="bg-teal-900/40 backdrop-blur-md rounded-xl border border-teal-700/30 overflow-hidden flex flex-col animate-fadeIn shadow-lg shadow-teal-500/0 hover:shadow-teal-500/10 transition-all duration-500" style={{ animationDelay: '200ms' }}>
          <div className="p-4 border-b border-teal-700/30 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <MessageSquare size={18} className="text-teal-500 transition-all duration-300 hover:text-teal-300 hover:scale-110" />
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
          <div className="p-4 flex flex-col gap-3 max-h-[500px] overflow-y-auto pr-2">
            {isLoading ? (
              Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="bg-teal-950/50 border border-teal-800/50 flex flex-col p-3 animate-pulse">
                  <div className="h-8 bg-teal-800/30 mb-3" />
                  <div className="h-20 bg-teal-800/30 mb-3" />
                  <div className="grid grid-cols-3 gap-1.5 text-[11px] text-teal-500 text-center">
                    <div className="h-4 bg-teal-800/30" />
                    <div className="h-4 bg-teal-800/30" />
                    <div className="h-4 bg-teal-800/30" />
                  </div>
                </div>
              ))
            ) : forumReports && forumReports.length > 0 ? (
              forumReports.map((report) => {
                const author = normalizeAuthor(report.author);
                const timeLabel = getReportTimeLabel(report);
                const waterStatus = report.water_status;
                const content = report.content || 'Текст отчета пуст...';
                const location = report.location || 'Рыбинское море';
                const depth = report.depth || 'Поливы';
                const target = report.targetSpecies || 'Разная рыба';

                return (
                  <div key={report.id} className="bg-teal-950/50 border border-teal-800/50 flex flex-col p-3 hover:bg-teal-800/30 hover:border-teal-500/50 transition-colors">
                    <div className="flex items-start justify-between gap-1 pb-2 border-b border-teal-800/50 mb-2">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[13px] font-medium text-teal-100">{author}</span>
                        <span className="text-[11px] text-teal-500">{timeLabel}</span>
                      </div>
                      {waterStatus ? (
                        <span className="text-[10px] uppercase tracking-[0.2em] text-teal-100 bg-teal-800/60 px-2 py-0.5 border border-teal-700">
                          Гидроузел: {waterStatus}
                        </span>
                      ) : null}
                    </div>
                    <div className="pb-3">
                      <p className="text-[13px] text-slate-300 leading-normal">{content}</p>
                    </div>
                    <div className="border-t border-teal-800/50 pt-2 grid grid-cols-3 gap-1.5 text-[11px] text-teal-500 text-center">
                      <div className="border border-teal-700 px-2 py-1">{location}</div>
                      <div className="border border-teal-700 px-2 py-1">{depth}</div>
                      <div className="border border-teal-700 px-2 py-1">{target}</div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="bg-teal-950/50 border border-teal-800/50 flex items-center justify-center p-6 text-sm text-teal-100">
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