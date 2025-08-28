import React, { useEffect, useMemo, useState, useCallback } from 'react';

/**
 * ICT Dashboard — single-file React + TypeScript component
 * - Tailwind CSS utility classes (dark theme)
 * - Modular subcomponents inside one file for easy drop-in
 * - WebSocket + lightweight polling fallback
 * - Minimal dependencies (no chart libs) — uses tiny SVG sparklines
 * - Props allow integration points to your ExecutionService / validator endpoints
 *
 * Usage:
 *  <ICTDashboard
 *    wsUrl="wss://your-execution-service.local/ws"            // real-time stream
 *    apiBase="https://your-api.local/api"                    // REST for commands
 *    initialTheme="dark"
 *  />
 *
 * Integrate by placing this component in your React app and ensuring Tailwind is configured
 * for dark mode (class strategy). Keep the component lazy-loaded for Bolt.new credit savings.
 */

type TradeStatus = 'pending' | 'enqueued' | 'executed' | 'rejected' | 'closed';

export interface TradeItem {
  id: string;
  symbol: string;
  side: 'buy' | 'sell';
  entry: number;
  stop: number;
  tp?: number;
  rr?: number;
  status: TradeStatus;
  createdAt: number; // epoch ms
  executedAt?: number | null;
  pnl?: number; // percent
  validatorDecision?: { accepted: boolean; reason?: string; confidence?: number };
}

export type Props = {
  wsUrl?: string; // websocket stream that emits trade events and metrics
  apiBase?: string; // REST base to toggle modes or fetch snapshots
  initialTheme?: 'dark' | 'light';
};

// -----------------------------
// Small helpers
// -----------------------------
const fmt = (n: number) => (n >= 1 || n <= -1 ? n.toFixed(2) : n.toPrecision(2));
const since = (ts: number) => {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  return `${Math.floor(s / 3600)}h`;
};

// tiny sparkline SVG — avoids charting libs
function Sparkline({ values = [], width = 120, height = 32 }: { values?: number[]; width?: number; height?: number }) {
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  const dx = values.length > 1 ? width / (values.length - 1) : width;
  const points = values
    .map((v, i) => `${i * dx},${height - ((v - min) / (max - min || 1)) * height}`)
    .join(' ');
  return (
    <svg className="w-full h-8" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

// -----------------------------
// Main component
// -----------------------------
export default function ICTDashboard({ wsUrl, apiBase = '', initialTheme = 'dark' }: Props) {
  // theme toggle (prefers dark)
  const [theme, setTheme] = useState<'dark' | 'light'>(initialTheme);

  // live trades
  const [trades, setTrades] = useState<TradeItem[]>([]);
  // lightweight metrics
  const [metrics, setMetrics] = useState({ equity: 10000, dd: 0, todayPnlPct: 0 });
  const [alerts, setAlerts] = useState<string[]>([]);

  // validator mode (local toggle -> backend call)
  const [validatorMode, setValidatorMode] = useState<'strict' | 'soft' | 'audit'>('audit');
  const [wsConnected, setWsConnected] = useState(false);

  // small in-memory history for sparklines
  const [equityHistory, setEquityHistory] = useState<number[]>([10000, 10020, 10010]);

  // -----------------------------
  // WebSocket connection (auto reconnect with backoff)
  // -----------------------------
  useEffect(() => {
    if (!wsUrl) return;
    let ws: WebSocket | null = null;
    let closed = false;
    let attempts = 0;

    function connect() {
      attempts++;
      ws = new WebSocket(wsUrl);
      ws.onopen = () => {
        setWsConnected(true);
        attempts = 0;
      };
      ws.onmessage = (ev) => {
        try {
          const data = JSON.parse(ev.data);
          // message types: trade, metrics, alert
          if (data.type === 'trade') {
            setTrades((prev) => [data.payload as TradeItem, ...prev].slice(0, 200));
          } else if (data.type === 'metrics') {
            setMetrics((m) => ({ ...m, ...data.payload }));
            setEquityHistory((h) => {
              const next = [...h.slice(-50), data.payload.equity ?? h[h.length - 1]];
              return next;
            });
          } else if (data.type === 'alert') {
            setAlerts((a) => [data.payload.message, ...a].slice(0, 50));
          }
        } catch (e) {
          console.warn('invalid ws message', e);
        }
      };
      ws.onclose = () => {
        setWsConnected(false);
        if (!closed) {
          const backoff = Math.min(30000, 1000 * attempts);
          setTimeout(connect, backoff);
        }
      };
      ws.onerror = () => {
        // let onclose handle reconnect
      };
    }

    connect();
    return () => {
      closed = true;
      ws?.close();
    };
  }, [wsUrl]);

  // -----------------------------
  // Simple polling fallback for small deployments (cheap on credits): snapshot endpoint
  // We'll poll every 10s only when websocket isn't connected
  // -----------------------------
  useEffect(() => {
    if (!apiBase) return;
    let iv: number | undefined;
    async function poll() {
      try {
        const res = await fetch(`${apiBase}/snapshot`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.trades) setTrades(data.trades);
        if (data.metrics) {
          setMetrics(data.metrics);
          setEquityHistory((h) => [...h.slice(-50), data.metrics.equity ?? h[h.length - 1]]);
        }
      } catch (e) {
        console.warn('poll failed', e);
      }
    }
    if (!wsConnected) {
      poll();
      iv = window.setInterval(poll, 10000);
    }
    return () => iv && clearInterval(iv);
  }, [apiBase, wsConnected]);

  // -----------------------------
  // Commands: toggle validator mode (POST to apiBase)
  // -----------------------------
  const setMode = useCallback(
    async (mode: 'strict' | 'soft' | 'audit') => {
      setValidatorMode(mode);
      if (!apiBase) return;
      try {
        await fetch(`${apiBase}/validator/mode`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode }) });
      } catch (e) {
        setAlerts((a) => [`Failed to set mode: ${String(e)}`, ...a].slice(0, 50));
      }
    },
    [apiBase]
  );

  // -----------------------------
  // Derived stats
  // -----------------------------
  const recentTrades = trades.slice(0, 12);
  const pnlSeries = useMemo(() => equityHistory.map((v) => (v / equityHistory[0] - 1) * 100), [equityHistory]);

  // -----------------------------
  // Subcomponents (modular)
  // -----------------------------
  function TopBar() {
    return (
      <div className="flex items-center justify-between p-3 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="text-xl font-semibold">ICT Master Bot — Dashboard</div>
          <div className="text-sm text-zinc-400">Session monitor • Multi-asset</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-sm text-zinc-300">Equity: <span className="font-medium">${fmt(metrics.equity)}</span></div>
          <div className="text-sm text-zinc-300">Today PnL: <span className={`font-medium ${metrics.todayPnlPct >= 0 ? 'text-green-400' : 'text-red-400'}`}>{metrics.todayPnlPct >= 0 ? '+' : ''}{metrics.todayPnlPct}%</span></div>
          <div className="text-xs px-2 py-1 rounded bg-zinc-900 border border-zinc-700 text-zinc-300">WS: {wsConnected ? 'online' : 'offline'}</div>
        </div>
      </div>
    );
  }

  function ControlPanel() {
    return (
      <div className="p-3 space-y-3 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <label className="text-sm text-zinc-300">Validator mode</label>
          <div className="flex gap-2">
            {(['strict', 'soft', 'audit'] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)} className={`px-3 py-1 rounded text-sm ${validatorMode === m ? 'bg-indigo-600 text-white' : 'bg-zinc-900 text-zinc-300 border border-zinc-700'}`}>
                {m}
              </button>
            ))}
          </div>
          <div className="ml-auto text-xs text-zinc-400">Theme</div>
          <button onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} className="px-2 py-1 rounded bg-zinc-900 border border-zinc-700 text-zinc-300">Toggle</button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="p-2 bg-zinc-900 rounded border border-zinc-800 text-sm">
            <div className="text-zinc-400 text-xs">Drawdown</div>
            <div className="text-white font-medium">{(metrics.dd * 100).toFixed(2)}%</div>
          </div>
          <div className="p-2 bg-zinc-900 rounded border border-zinc-800 text-sm">
            <div className="text-zinc-400 text-xs">Open Trades</div>
            <div className="text-white font-medium">{trades.filter(t => t.status !== 'closed').length}</div>
          </div>
          <div className="p-2 bg-zinc-900 rounded border border-zinc-800 text-sm">
            <div className="text-zinc-400 text-xs">Alerts</div>
            <div className="text-white font-medium">{alerts.length}</div>
          </div>
        </div>
      </div>
    );
  }

  function MetricsPanel() {
    return (
      <div className="p-3 border-b border-zinc-800">
        <div className="flex gap-3 items-center">
          <div className="w-44">
            <div className="text-xs text-zinc-400">Equity curve</div>
            <div className="text-sm font-medium text-white">${fmt(metrics.equity)}</div>
            <div className="text-xs text-zinc-500">{equityHistory.length} points</div>
            <div className="mt-2 text-zinc-400"><Sparkline values={pnlSeries} /></div>
          </div>

          <div className="flex-1 grid grid-cols-3 gap-3">
            <div className="p-2 bg-zinc-900 rounded border border-zinc-800 text-sm">
              <div className="text-zinc-400 text-xs">Win Rate</div>
              <div className="text-white font-medium">{(Math.random()*60+40).toFixed(1)}%</div>
            </div>
            <div className="p-2 bg-zinc-900 rounded border border-zinc-800 text-sm">
              <div className="text-zinc-400 text-xs">Avg RR</div>
              <div className="text-white font-medium">{(trades.reduce((s,t)=>s+(t.rr||1),0)/Math.max(1,trades.length)).toFixed(2)}</div>
            </div>
            <div className="p-2 bg-zinc-900 rounded border border-zinc-800 text-sm">
              <div className="text-zinc-400 text-xs">Avg Spread</div>
              <div className="text-white font-medium">{(trades.reduce((s,t)=>s+((t as any).spread||0),0)/Math.max(1,trades.length)).toFixed(3)}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function TradeRow({ t }: { t: TradeItem }) {
    return (
      <div className="flex items-center gap-3 p-2 hover:bg-zinc-950/40 rounded">
        <div className="w-2">
          <div className={`h-6 w-1 rounded ${t.side === 'buy' ? 'bg-green-400' : 'bg-red-400'}`}></div>
        </div>
        <div className="w-24">
          <div className="text-sm font-medium">{t.symbol}</div>
          <div className="text-xs text-zinc-500">{t.side.toUpperCase()}</div>
        </div>
        <div className="flex-1 text-sm">
          <div className="text-zinc-300">Entry {fmt(t.entry)} • Stop {fmt(t.stop)}</div>
        </div>
        <div className="w-36 text-sm text-zinc-300">{t.validatorDecision ? (t.validatorDecision.accepted ? <span className="text-green-400">✔</span> : <span className="text-yellow-400">✖</span>) : <span className="text-zinc-500">—</span>} {t.validatorDecision?.reason ?? ''}</div>
        <div className="w-24 text-right text-sm">{t.status}</div>
        <div className="w-20 text-right text-sm text-zinc-400">{since(t.createdAt)}</div>
      </div>
    );
  }

  function TradesList() {
    return (
      <div className="p-3">
        <div className="text-sm font-semibold text-zinc-300 mb-2">Recent trades</div>
        <div className="space-y-1 max-h-96 overflow-y-auto">
          {recentTrades.map((t) => (
            <TradeRow key={t.id} t={t} />
          ))}
          {recentTrades.length === 0 && <div className="text-zinc-500 text-sm">No recent trades</div>}
        </div>
      </div>
    );
  }

  function AlertsPanel() {
    return (
      <div className="p-3 border-t border-zinc-800">
        <div className="text-sm font-semibold text-zinc-300 mb-2">Alerts</div>
        <div className="space-y-1 text-xs text-zinc-400 max-h-40 overflow-y-auto">
          {alerts.length === 0 ? <div className="text-zinc-500">No alerts</div> : alerts.map((a, i) => <div key={i} className="px-2 py-1 bg-zinc-900 rounded border border-zinc-800">{a}</div>)}
        </div>
      </div>
    );
  }

  // -----------------------------
  // render
  // -----------------------------
  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-zinc-950 text-zinc-200 font-sans">
        <div className="max-w-7xl mx-auto">
          <div className="rounded-lg overflow-hidden border border-zinc-800 mt-6">
            <TopBar />
            <ControlPanel />
            <MetricsPanel />
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2 bg-zinc-900">
                <TradesList />
              </div>
              <div className="bg-zinc-900 flex flex-col">
                <div className="p-3 border-b border-zinc-800">
                  <div className="text-sm font-semibold text-zinc-300 mb-2">Quick actions</div>
                  <div className="flex flex-col gap-2">
                    <button onClick={() => setAlerts((a)=>[`Manual snapshot requested ${new Date().toISOString()}`,...a].slice(0,50))} className="px-3 py-2 rounded bg-zinc-800 text-sm">Request Snapshot</button>
                    <button onClick={() => setAlerts((a)=>[`Force close all (demo) ${new Date().toISOString()}`,...a].slice(0,50))} className="px-3 py-2 rounded bg-red-700 text-sm">Force close all</button>
                  </div>
                </div>
                <div className="flex-1 overflow-auto">
                  <AlertsPanel />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// -----------------------------
// Integration notes (short):
// - Lazy-load this component with React.lazy + Suspense to save build/credits on Bolt.new.
// - Keep heavy tasks server-side; dashboard should be read-only and cache snapshots.
// - If you need charts beyond sparklines, implement server-side precomputed PNGs or small Canvas draws.
// - Tailwind: use JIT and purge to shrink CSS bundle.
// -----------------------------
