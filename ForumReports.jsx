import React, { useState } from 'react';
import { Search, MapPin } from 'lucide-react';

const mockReports = [
  {
    id: '1',
    location: 'Молога, район Борка',
    target_species: 'Судак',
    content: 'Вчера с утра отличный выход судака на джиг. Глубина 8-10 метров, работала резина 4-5 дюймов темных цветов. К обеду стих, единичные поклевки.',
    author: 'IvanFisher',
    lure_type: 'Джиг (силикон 4")'
  },
  {
    id: '2',
    location: 'Сёбла, устье',
    target_species: 'Окунь',
    content: 'Много мелкого окуня, стоит плотными стаями на бровке 3-5м. Берет на все, но лучше всего отзывается на отводной поводок.',
    author: 'SpinningMaster',
    lure_type: 'Отводной поводок'
  },
  {
    id: '3',
    location: 'Коприно',
    target_species: 'Щука',
    content: 'Взяли пару хороших щук вдоль камыша. Работают крупные воблеры натуральной раскраски. Вода еще холодная.',
    author: 'Lomov',
    lure_type: 'Воблер (110мм)'
  }
];

export default function ForumReports() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="min-h-screen bg-slate-950 p-6 md:p-12 font-sans text-slate-300">
      <div className="max-w-5xl mx-auto">
        
        {/* Шапка и умный поиск */}
        <div className="mb-10">
          <h2 className="text-teal-400 text-2xl font-light mb-6 tracking-wide">
            Сводка с водоема
          </h2>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
            <input 
              type="text"
              placeholder="Например: Где сейчас выход судака на джиг?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg py-4 pl-12 pr-4 text-slate-300 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-teal-500/50 transition-all shadow-none"
            />
          </div>
        </div>

        {/* Лента отчетов (Сетка на больших экранах, колонка на мобилках) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockReports.map((report) => (
            <div 
              key={report.id} 
              className="bg-slate-900 border border-slate-800/80 rounded-xl hover:border-teal-900/50 transition-colors flex flex-col overflow-hidden"
            >
              <div className="p-5 pb-3 flex justify-between items-start gap-4">
                <span className="font-medium text-slate-100 flex items-center gap-2 text-sm">
                  <MapPin size={16} className="text-teal-500" />
                  {report.location}
                </span>
                <span className="text-xs text-teal-400 font-medium px-2 py-1 bg-teal-400/10 rounded-md shrink-0">
                  {report.target_species}
                </span>
              </div>
              
              <div className="px-5 pb-4 flex-1">
                <p className="text-slate-400 leading-relaxed text-sm">
                  {report.content}
                </p>
              </div>
              
              <div className="px-5 py-3 border-t border-slate-800/50 bg-slate-900/50 flex justify-between text-xs text-slate-500 mt-auto">
                <span>✍️ {report.author}</span>
                <span>🪝 {report.lure_type}</span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}