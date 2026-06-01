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

              <div className="w-full overflow-x-auto pb-4">
                <table className="w-full min-w-[500px] text-sm text-left border-separate border-spacing-px rounded-3xl border border-teal-700/30 bg-teal-900/30 text-slate-300 overflow-hidden">
                  <thead>
                    <tr>
                      <th className="bg-slate-950/60 p-4 font-semibold text-slate-100 whitespace-nowrap">Вид</th>
                      <th className="bg-slate-950/60 p-4 text-center uppercase tracking-[0.35em] text-slate-400 whitespace-nowrap font-normal">Утро</th>
                      <th className="bg-slate-950/60 p-4 text-center uppercase tracking-[0.35em] text-slate-400 whitespace-nowrap font-normal">День</th>
                      <th className="bg-slate-950/60 p-4 text-center uppercase tracking-[0.35em] text-slate-400 whitespace-nowrap font-normal">Вечер</th>
                      <th className="bg-slate-950/60 p-4 text-center uppercase tracking-[0.35em] text-slate-400 whitespace-nowrap font-normal">Тренд</th>
                    </tr>
                  </thead>
                  <tbody>
                  {
[
                     { species: 'Щука', icon: Fish, cells: ['good', 'medium', 'poor'], trend: 'up' },
                     { species: 'Окунь', icon: Fish, cells: ['medium', 'good', 'medium'], trend: 'right' },
                     { species: 'Судак', icon: Fish, cells: ['poor', 'medium', 'good'], trend: 'down' }
                  ].map((row) => (
                    <tr key={row.species}>
                      <td className="bg-slate-950/60 p-4 flex items-center gap-3 whitespace-nowrap">
                        <row.icon size={18} className="text-teal-300" />
                        <span className="font-medium text-slate-100">{row.species}</span>
                      </td>
                      {row.cells.map((status, index) => {
                        const mapping = {
                          good: { label: 'Хорошо', icon: ArrowUp, color: 'text-emerald-400' },
                          medium: { label: 'Средне', icon: ArrowRight, color: 'text-amber-400' },
                          poor: { label: 'Слабо', icon: ArrowDown, color: 'text-rose-400' }
                        }[status as 'good' | 'medium' | 'poor'];
                        const CellIcon = mapping.icon;
                        return (
                          <td key={`${row.species}-${index}`} className="bg-slate-950/40 p-4 text-center whitespace-nowrap">
                            <div className={`mx-auto inline-flex items-center gap-2 text-sm font-semibold ${mapping.color}`}>
                              <CellIcon size= {16} />
                              {mapping.label}
                            </div>
                          </td>
                        );
                      })}
                      <td className="bg-slate-950/40 p-4 text-center whitespace-nowrap">
                        <div className="mx-auto inline-flex items-center gap-2 text-sm font-semibold text-slate-100">
                          {row.trend === 'up' ? <ArrowUp size= {16} className="text-emerald-400" /> : row.trend === 'right' ? <ArrowRight size= {16} className="text-amber-400" /> : <ArrowDown size= {16} className="text-rose-400" />}
                          <span>{row.trend === 'up' ? 'Рост' : row.trend === 'right' ? 'Стабильно' : 'Падение'}</span>
                        </div>
                      </td>
                    </tr>
                  )) }
                  </tbody>
                </table>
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

              <div className="w-full overflow-x-auto pb-4">
                <table className="w-full min-w-[500px] text-sm text-left border-separate border-spacing-px rounded-3xl border border-teal-700/30 bg-teal-900/30 text-slate-300 overflow-hidden">
                  <thead>
                    <tr>
                  <div className="bg-slate-950/60 p-4 font-semibold text-slate-100">Вид</div>
                  <th className="bg-slate-950/60 p-4 text-center uppercase tracking-[0.35em] text-slate-400 whitespace-nowrap font-normal">Утро</th>
                  <th className="bg-slate-950/60 p-4 text-center uppercase tracking-[0.35em] text-slate-400 whitespace-nowrap font-normal">День</th>
                  <th className="bg-slate-950/60 p-4 text-center uppercase tracking-[0.35em] text-slate-400 whitespace-nowrap font-normal">Вечер</th>
                  <th className="bg-slate-950/60 p-4 text-center uppercase tracking-[0.35em] text-slate-400 whitespace-nowrap font-normal">Тренд</th>
                    </tr>
                  </thead>
                  <tbody>

                  {[
                    { species: 'Щука', icon: Fish, cells: ['good', 'medium', 'poor'], trend: 'up' },
                    { species: 'Окунь', icon: Fish, cells: ['medium', 'good', 'medium'], trend: 'right' },
                    { species: 'Судак', icon: Fish, cells: ['poor', 'medium', 'good'], trend: 'down' }
                  ].map((row) => (
                    <tr key={row.species}>
                      <td className="bg-slate-950/60 p-4 flex items-center gap-3 whitespace-nowrap">
                        <row.icon size={18} className="text-teal-300" />
                        <span className="font-medium text-slate-100">{row.species}</span>
                      </td>
                      {row.cells.map((status, index) => {
                        const mapping = {
                          good: { label: 'Хорошо', icon: ArrowUp, color: 'text-emerald-400' },
                          medium: { label: 'Средне', icon: ArrowRight, color: 'text-amber-400' },
                          poor: { label: 'Слабо', icon: ArrowDown, color: 'text-rose-400' }
                        }[status as 'good' | 'medium' | 'poor'];
                        const CellIcon = mapping.icon;
                        return (
                          <td key={`${row.species}-${index}`} className="bg-slate-950/40 p-4 text-center whitespace-nowrap">
                            <div className={`mx-auto inline-flex items-center gap-2 text-sm font-semibold ${mapping.color}`}>
                              <CellIcon size={16} />
                              {mapping.label}
                            </div>
                          </td>
                        );
                      })}
                      <td className="bg-slate-950/40 p-4 text-center whitespace-nowrap">
                        <div className="mx-auto inline-flex items-center gap-2 text-sm font-semibold text-slate-100">
                          {row.trend === 'up' ? <ArrowUp size={16} className="text-emerald-400" /> : row.trend === 'right' ? <ArrowRight size={16} className="text-amber-400" /> : <ArrowDown size={16} className="text-rose-400" />}
                          <span>{row.trend === 'up' ? 'Рост' : row.trend === 'right' ? 'Стабильно' : 'Падение'}</span>
                        </div>
                      </td>
                    </tr>
                ))}
                  </tbody>
                </table>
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

              <div className="-mx-3 overflow-x-auto flex-nowrap snap-x hide-scrollbar px-3 pb-2">
                <div className="flex gap-4">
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
                    <div key={report.author + report.time} className="snap-start min-w-[85vw] sm:min-w-[300px] flex-shrink-0 rounded-3xl border border-teal-800/50 bg-teal-950/50 p-5 transition-colors duration-200 hover:bg-teal-800/30 hover:border-teal-500/50">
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
