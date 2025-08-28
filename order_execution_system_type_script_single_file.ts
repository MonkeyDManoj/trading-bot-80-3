Here’s a multi-file structure conversion for the Order Execution System with TradeLocker. I’ve split the single-file code into organized modules.

```
order-execution-system/
├── src/
│   ├── index.ts              # Entry point (Express + WebSocket server)
│   ├── types.ts              # Shared types (OrderRequest, ExecutionRecord, etc.)
│   ├── tradeLocker/
│   │   ├── TradeLocker.ts    # TradeLocker interface
│   │   ├── InMemoryTradeLocker.ts
│   │   └── RedisTradeLocker.ts (sketch)
│   ├── broker/
│   │   ├── BrokerAdapter.ts  # BrokerAdapter interface
│   │   └── MockBrokerAdapter.ts
│   ├── execution/
│   │   ├── ExecutionQueue.ts
│   │   ├── OrderSafety.ts
│   │   └── ExecutionService.ts
│   └── utils/
│       └── helpers.ts        # sleep, slippage calc, etc.
├── package.json
├── tsconfig.json
└── README.md
```

---

### **src/types.ts**
```ts
export type Side = "BUY" | "SELL";

export interface OrderRequest {
  clientId?: string;
  symbol: string;
  side: Side;
  volume: number;
  price?: number;
  type?: "MARKET" | "LIMIT" | "STOP";
  meta?: Record<string, any>;
}

export interface ExecutionRecord {
  id: string;
  request: OrderRequest;
  status: "PENDING" | "SENT" | "FILLED" | "REJECTED" | "FAILED" | "CANCELLED";
  attempts: number;
  error?: string;
  brokerOrderId?: string;
  timestamp: number;
  latencyMs?: number;
  slippage?: number;
}
```

---

### **src/tradeLocker/TradeLocker.ts**
```ts
export interface TradeLocker {
  lock(key: string, ttlMs?: number): Promise<boolean>;
  unlock(key: string): Promise<void>;
  isLocked(key: string): Promise<boolean>;
}
```

### **src/tradeLocker/InMemoryTradeLocker.ts**
```ts
import { TradeLocker } from "./TradeLocker";

export class InMemoryTradeLocker implements TradeLocker {
  private locks = new Map<string, number>();

  async lock(key: string, ttlMs = 30_000): Promise<boolean> {
    const now = Date.now();
    const expires = this.locks.get(key);
    if (expires && expires > now) return false;
    this.locks.set(key, now + ttlMs);
    return true;
  }

  async unlock(key: string): Promise<void> {
    this.locks.delete(key);
  }

  async isLocked(key: string): Promise<boolean> {
    const expires = this.locks.get(key);
    return !!expires && expires > Date.now();
  }
}
```

---

### **src/broker/BrokerAdapter.ts**
```ts
import { OrderRequest } from "../types";

export interface BrokerAdapter {
  name: string;
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  sendOrder(request: OrderRequest): Promise<{ brokerOrderId: string; filled?: boolean; filledPrice?: number }>;
  cancelOrder?(brokerOrderId: string): Promise<boolean>;
  getLatency?(): number;
}
```

### **src/broker/MockBrokerAdapter.ts**
```ts
import { BrokerAdapter } from "./BrokerAdapter";
import { OrderRequest } from "../types";

export class MockBrokerAdapter implements BrokerAdapter {
  name = "mock-broker";
  private connected = false;

  async connect() { this.connected = true; }
  async disconnect() { this.connected = false; }

  async sendOrder(request: OrderRequest) {
    if (!this.connected) throw new Error("broker-not-connected");
    await new Promise((r) => setTimeout(r, 50 + Math.random() * 200));
    if (Math.random() < 0.03) throw new Error("broker-reject: liquidity");
    const brokerOrderId = `MOCK-${Math.floor(Math.random() * 1e9)}`;
    return { brokerOrderId, filled: true, filledPrice: request.price ?? (1 + Math.random() * 0.001) };
  }

  getLatency() { return 50 + Math.random() * 200; }
}
```

---

### **src/execution/ExecutionQueue.ts**
```ts
import { ExecutionRecord, OrderRequest } from "../types";
import { BrokerAdapter } from "../broker/BrokerAdapter";
import { TradeLocker } from "../tradeLocker/TradeLocker";
import { sleep } from "../utils/helpers";

export class ExecutionQueue {
  private queue: string[] = [];
  private store = new Map<string, ExecutionRecord>();
  private processing = false;

  constructor(private broker: BrokerAdapter, private locker: TradeLocker, private emitEvent: (t: string, p: any) => void) {}

  enqueue(id: string, rec: ExecutionRecord) {
    this.store.set(id, rec);
    this.queue.push(id);
    this.kick();
  }

  get(id: string) { return this.store.get(id); }

  async kick() {
    if (this.processing) return;
    this.processing = true;
    try {
      while (this.queue.length > 0) {
        const id = this.queue.shift()!;
        const rec = this.store.get(id);
        if (!rec || rec.status !== "PENDING") continue;
        await this.processRecord(rec);
      }
    } finally { this.processing = false; }
  }

  private async processRecord(rec: ExecutionRecord) {
    const maxAttempts = 5;
    const baseDelay = 200;
    const lockKey = this.createLockKey(rec.request);
    const locked = await this.locker.lock(lockKey, 10_000);
    if (!locked) { rec.status = "REJECTED"; rec.error = "trade-locked-duplicate"; this.emitEvent("execution.rejected", rec); return; }

    try {
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        rec.attempts = attempt;
        rec.status = "SENT";
        rec.timestamp = Date.now();
        this.emitEvent("execution.sent", rec);
        const start = Date.now();
        try {
          const res = await this.broker.sendOrder(rec.request);
          rec.brokerOrderId = res.brokerOrderId;
          rec.status = res.filled ? "FILLED" : "SENT";
          rec.latencyMs = Date.now() - start;
          rec.slippage = this.calculateSlippage(rec.request, res.filledPrice);
          this.emitEvent("execution.filled", rec);
          break;
        } catch (err: any) {
          rec.error = String(err?.message ?? err);
          this.emitEvent("execution.error", rec);
          if (attempt === maxAttempts) { rec.status = "FAILED"; this.emitEvent("execution.failed", rec); break; }
          await sleep(baseDelay * Math.pow(2, attempt - 1) + Math.random() * 100);
        }
      }
    } finally { await this.locker.unlock(lockKey); }
  }

  private createLockKey(req: OrderRequest) {
    if (req.clientId) return `client:${req.clientId}`;
    return `trade:${req.symbol}:${req.side}:${req.volume}:${req.type ?? "MARKET"}`;
  }

  private calculateSlippage(req: OrderRequest, filledPrice?: number) {
    if (!filledPrice || !req.price) return undefined;
    return Math.abs(filledPrice - req.price);
  }
}
```

---

### **src/execution/OrderSafety.ts**
```ts
import { OrderRequest, ExecutionRecord } from "../types";

export class OrderSafety {
  constructor(private maxVolumePerTrade = 10, private maxOpenTradesPerSymbol = 3) {}

  async validate(request: OrderRequest, currentOpenTrades: ExecutionRecord[]): Promise<{ ok: boolean; reason?: string }>
  {
    if (!request.symbol) return { ok: false, reason: "missing-symbol" };
    if (request.volume <= 0) return { ok: false, reason: "invalid-volume" };
    if (request.volume > this.maxVolumePerTrade) return { ok: false, reason: "volume-limit" };

    const openForSymbol = currentOpenTrades.filter(t => t.status === "FILLED" || t.status === "SENT").length;
    if (openForSymbol >= this.maxOpenTradesPerSymbol) return { ok: false, reason: "too-many-open-trades-for-symbol" };

    return { ok: true };
  }
}
```

---

### **src/execution/ExecutionService.ts**
```ts
import { v4 as uuidv4 } from "uuid";
import WebSocket from "ws";
import { ExecutionRecord, OrderRequest } from "../types";
import { BrokerAdapter } from "../broker/BrokerAdapter";
import { TradeLocker } from "../tradeLocker/TradeLocker";
import { ExecutionQueue } from "./ExecutionQueue";
import { OrderSafety } from "./OrderSafety";

export class ExecutionService {
  private executionQueue: ExecutionQueue;
  private records = new Map<string, ExecutionRecord>();
  private safety: OrderSafety;
  private broadcasts = new Set<WebSocket>();

  constructor(private broker: BrokerAdapter, private locker: TradeLocker) {
    this.executionQueue = new ExecutionQueue(this.broker, this.locker, (t, p) => this.broadcast(t, p));
    this.safety = new OrderSafety();
  }

  async start() { await this.broker.connect(); }
  async stop() { await this.broker.disconnect(); }

  async submitOrder(req: OrderRequest) {
    const id = uuidv4();
    const rec: ExecutionRecord = { id, request: req, status: "PENDING", attempts: 0, timestamp: Date.now() };

    const openTrades = Array.from(this.records.values()).filter(r => r.request.symbol === req.symbol);
    const safety = await this.safety.validate(req, openTrades);
    if (!safety.ok) { rec.status = "REJECTED"; rec.error = safety.reason; this.records.set(id, rec); this.broadcast("execution.rejected", rec); return rec; }

    if (req.clientId) {
      const existing = Array.from(this.records.values()).find(r => r.request.clientId === req.clientId);
      if (existing) return existing;
    }

    this.records.set(id, rec);
    this.executionQueue.enqueue(id, rec);
    this.broadcast("execution.queued", rec);
    return rec;
  }

  getStatus(id: string) { return this.records.get(id); }

  attachWebSocket(ws: WebSocket) { this.broadcasts.add(ws); ws.on("close", () => this.broadcasts.delete(ws)); }

  private broadcast(topic: string, payload: any) {
    const msg = JSON.stringify({ topic, payload });
    for (const ws of this.broadcasts) if (ws.readyState === WebSocket.OPEN) ws.send(msg);
  }
}
```

---

### **src/utils/helpers.ts**
```ts
export const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
```

---

### **src/index.ts**
```ts
import express from "express";
import bodyParser from "body-parser";
import http from "http";
import WebSocket, { WebSocketServer } from "ws";
import { MockBrokerAdapter } from "./broker/MockBrokerAdapter";
import { InMemoryTradeLocker } from "./tradeLocker/InMemoryTradeLocker";
import { ExecutionService } from "./execution/ExecutionService";
import { OrderRequest } from "./types";

async function main() {
  const app = express();
  app.use(bodyParser.json());

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server });

  const broker = new MockBrokerAdapter();
  const locker = new InMemoryTradeLocker();
  const execService = new ExecutionService(broker, locker);
  await execService.start();

  wss.on("connection", (ws) => { execService.attachWebSocket(ws); ws.send(JSON.stringify({ topic: "connection", payload: { ok: true } })); });

  app.post("/order", async (req, res) => {
    try { const rec = await execService.submitOrder(req.body as OrderRequest); res.json(rec); }
    catch (err: any) { res.status(500).json({ error: String(err?.message ?? err) }); }
  });

  app.get("/status/:id", (req, res) => {
    const rec = execService.getStatus(req.params.id);
    if (!rec) return res.status(404).json({ error: "not-found" });
    res.json(rec);
  });

  app.get("/health", (_, res) => res.json({ ok: true, time: Date.now() }));

  const port = process.env.PORT ? Number(process.env.PORT) : 3001;
  server.listen(port, () => console.log(`Order Execution System listening on ${port}`));
}

main().catch(err => console.error(err));
```

---

👉 Now you’ve got a **clean multi-file architecture** with TradeLocker support. 

Do you want me to also include a **Dockerfile + npm scripts** so you can spin it up easily in a VPS/prop firm test environment? Or keep it bare for now?
