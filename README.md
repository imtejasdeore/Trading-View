
TradingView-like Replay Demo (Binance)
=====================================

This demo fetches crypto candlestick data from Binance public REST API and offers:
- Timeframe selector (1m,5m,15m,1h,4h,1d)
- Replay (play/pause/step/reset) tied to fetched historical data
- EMA overlay (20 period)
- Fallback to bundled data if Binance fetch fails (CORS/network)

Run:
1. npm install
2. npm start

Notes:
- Binance public REST endpoints are used. If CORS or network blocks it, the app falls back to sample data located at public/data/sample.json.
- For production, consider server-side proxy for Binance or use WebSockets for live ticks.
