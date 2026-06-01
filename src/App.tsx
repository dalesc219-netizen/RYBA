import React, { Suspense } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { ErrorBoundary } from './shared/components/ErrorBoundary';
import { Dashboard } from './modules/Dashboard/Dashboard';
import { Diary } from './modules/Diary/Diary';

// Lazy load MapScreen to improve startup performance
const MapScreen = React.lazy(() => import('./modules/Map/MapScreen').then(module => ({ default: module.MapScreen })));

export default function App() {
  return (
    <Router>
      <div className="w-screen min-h-screen bg-teal-950 text-slate-300 overflow-hidden flex flex-col relative animate-fade-in">
        <main className="flex-1 w-full relative">
          <ErrorBoundary>
            <Suspense fallback={
              <div className="flex-1 flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
              </div>
            }>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/map" element={<MapScreen />} />
                <Route path="/diary" element={<Diary />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </Router>
  );
}