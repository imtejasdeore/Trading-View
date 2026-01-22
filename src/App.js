import React from 'react';
import TradingChart from './components/TradingChart';

export default function App(){
  return (
    <div className="min-h-screen p-6 bg-gray-100">
      <div className="max-w-6xl mx-auto">
        <header className="mb-4">
          <h1 className="text-2xl font-bold">TradingView-like Replay (Binance)</h1>
          <p className="text-sm text-gray-600">Personal demo: live (crypto) data via Binance public API, timeframe selector, replay and EMA indicator.</p>
        </header>
        <main className="bg-white rounded shadow p-4">
          <TradingChart />
        </main>
      </div>
    </div>
  );
}
