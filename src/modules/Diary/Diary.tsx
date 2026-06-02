import { useEffect, useState } from 'react';
import { MapPin, Clock, Trash2, Camera, ArrowLeft } from 'lucide-react';
import { deleteCatch, getAllCatches, type OfflineCatchRecord } from '../../core/database/localCatchStorage';
import { useNavigate } from 'react-router-dom';

export function Diary() {
  const navigate = useNavigate();
  const [catches, setCatches] = useState<OfflineCatchRecord[] | null>(null);

  const loadCatches = async () => {
    const saved = await getAllCatches();
    setCatches(saved);
  };

  useEffect(() => {
    loadCatches();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm('Точно удалить эту запись?')) {
      await deleteCatch(id);
      await loadCatches();
    }
  };

  return (
    <div className="flex flex-col h-full bg-teal-950 text-teal-50 p-4 pt-20">
      <div className="mb-6 inline-flex items-center gap-3 rounded-2xl border border-teal-700/70 bg-teal-900/90 px-3 py-2 text-teal-50 shadow-xl">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 rounded-2xl border border-teal-800/70 bg-teal-900/90 px-3 py-2 text-sm font-medium text-teal-50 transition hover:bg-teal-800/90"
        >
          <ArrowLeft size={16} />
          Главная
        </button>
      </div>
      <h1 className="text-3xl font-bold mb-6 text-teal-50">Дневник уловов</h1>
      
      <div className="flex-1 overflow-y-auto pb-6 space-y-4">
        {!catches && (
          <div className="text-center text-teal-500 py-10 animate-pulse">Загрузка...</div>
        )}
        
        {catches && catches.length === 0 && (
          <div className="text-center text-teal-500 py-10 bg-teal-900 rounded-2xl border border-teal-800">
            <p>Дневник пока пуст.</p>
            <p className="text-sm mt-2">Сделайте первую поимку на главном экране!</p>
          </div>
        )}

        {catches && catches.map(record => (
          <div key={record.id} className="bg-teal-900 rounded-2xl p-4 border border-teal-800 shadow-xl relative group">
            <button 
              onClick={() => handleDelete(record.id)}
              className="absolute top-4 right-4 text-teal-500 hover:text-rose-500 transition-colors"
            >
              <Trash2 size={20} />
            </button>
            
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-teal-300 text-sm">
                <Clock size={16} />
                <span>{new Date(record.timestamp).toLocaleString('ru-RU')}</span>
              </div>
              
              <div className="flex items-center gap-2 text-teal-100 font-mono text-sm">
                <MapPin size={16} className="text-amber-500" />
                <span>{record.lat.toFixed(5)}, {record.lng.toFixed(5)}</span>
              </div>
              
              {(record.notes || record.tackle) ? (
                <div className="mt-3 p-3 bg-teal-950 rounded-xl text-sm text-teal-100">
                  {record.notes && <p><span className="text-teal-500">Заметка:</span> {record.notes}</p>}
                  {record.tackle && <p className="mt-1"><span className="text-teal-500">Снасть:</span> {record.tackle}</p>}
                </div>
              ) : (
                <div className="mt-3 p-3 bg-teal-950/50 rounded-xl text-sm text-teal-500 italic">
                  Нет заметок (черновик)
                </div>
              )}
              
              {record.media_uris && record.media_uris.length > 0 && (
                <div className="mt-3 flex gap-2 overflow-x-auto">
                  {record.media_uris.map((_, idx) => (
                    <div key={idx} className="w-16 h-16 bg-teal-800 rounded-lg flex items-center justify-center border border-teal-700 flex-shrink-0">
                      <Camera size={20} className="text-teal-600" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
