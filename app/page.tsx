"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "remember-cards:extracted-v1";

const SUITS = [
  { id: "hearts", label: "Hearts", symbol: "♥", red: true },
  { id: "diamonds", label: "Diamonds", symbol: "♦", red: true },
  { id: "clubs", label: "Clubs", symbol: "♣", red: false },
  { id: "spades", label: "Spades", symbol: "♠", red: false },
] as const;

type SuitId = (typeof SUITS)[number]["id"];

/** High card first (bridge-style), all 13 ranks */
const RANKS = [
  "A",
  "K",
  "Q",
  "J",
  "10",
  "9",
  "8",
  "7",
  "6",
  "5",
  "4",
  "3",
  "2",
] as const;

type Rank = (typeof RANKS)[number];

function cardKey(suit: SuitId, rank: Rank): string {
  return `${suit}:${rank}`;
}

function parseStored(raw: string | null): Set<string> {
  if (!raw) return new Set();
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((x): x is string => typeof x === "string"));
  } catch {
    return new Set();
  }
}

export default function Home() {
  const [extracted, setExtracted] = useState<Set<string>>(() => new Set());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setExtracted(parseStored(localStorage.getItem(STORAGE_KEY)));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...extracted]));
  }, [extracted, hydrated]);

  const toggle = useCallback((suit: SuitId, rank: Rank) => {
    const key = cardKey(suit, rank);
    setExtracted((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const reset = useCallback(() => setExtracted(new Set()), []);

  const stats = useMemo(() => {
    const total = SUITS.length * RANKS.length;
    const out = extracted.size;
    const inDeck = total - out;
    const bySuit = SUITS.map((s) => {
      const removed = RANKS.filter((r) => extracted.has(cardKey(s.id, r))).length;
      return { ...s, remaining: RANKS.length - removed, removed };
    });
    return { total, out, inDeck, bySuit };
  }, [extracted]);

  return (
    <div className="min-h-dvh flex flex-col bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-20">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:py-3">
          <div>
            <h1 className="text-lg font-semibold tracking-tight sm:text-xl">
              Remember Cards
            </h1>
            <p className="text-xs text-slate-400 sm:text-sm">
              Tap a card when it leaves — bright tiles are still in play; dim
              strikethrough are gone.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <span className="rounded-full border-2 border-emerald-400/60 bg-emerald-600/25 px-3 py-1 text-xs font-semibold text-emerald-50 tabular-nums shadow-sm shadow-emerald-950/40 sm:text-sm">
              Still in play: {stats.inDeck}/{stats.total}
            </span>
            <button
              type="button"
              onClick={reset}
              className="rounded-full border border-slate-600 bg-slate-800/80 px-4 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-700 active:scale-[0.98] sm:text-sm"
            >
              Reset all
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-3 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-4 sm:py-6">
        <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] sm:text-xs">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-950/50 px-3 py-1 font-medium text-emerald-100">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-sm bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
              aria-hidden
            />
            Still in play
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-600/80 bg-slate-900/80 px-3 py-1 font-medium text-slate-500 line-through decoration-slate-500">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-sm bg-slate-600 opacity-50"
              aria-hidden
            />
            Gone / used
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {stats.bySuit.map((suit) => (
            <section
              key={suit.id}
              aria-label={`${suit.label} pile`}
              className="flex flex-col rounded-2xl border border-slate-700/90 bg-slate-900/70 p-3 shadow-xl shadow-black/30 sm:p-4"
            >
              <div className="mb-3 flex items-baseline justify-between gap-2 border-b border-slate-800/80 pb-2">
                <h2
                  className={`text-sm font-semibold sm:text-base ${
                    suit.red ? "text-rose-300" : "text-cyan-100"
                  }`}
                >
                  <span className="mr-1.5 text-base sm:text-lg" aria-hidden>
                    {suit.symbol}
                  </span>
                  {suit.label}
                </h2>
                <span className="rounded-md bg-slate-800/90 px-2 py-0.5 text-xs font-semibold tabular-nums text-amber-200 ring-1 ring-amber-500/40">
                  {suit.remaining} left
                </span>
              </div>

              <ul className="grid grid-cols-4 gap-2 sm:grid-cols-3">
                {RANKS.map((rank) => {
                  const key = cardKey(suit.id, rank);
                  const isOut = extracted.has(key);
                  return (
                    <li key={key}>
                      <button
                        type="button"
                        onClick={() => toggle(suit.id, rank)}
                        aria-pressed={isOut}
                        className={[
                          "flex h-11 w-full min-w-0 cursor-pointer select-none items-center justify-center rounded-xl text-sm font-bold tabular-nums transition sm:h-12 sm:text-base",
                          "touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300/90",
                          isOut
                            ? "border-2 border-dashed border-slate-600 bg-slate-950/90 text-slate-600 line-through decoration-2 decoration-slate-500 opacity-55 saturate-0 hover:opacity-70"
                            : suit.red
                              ? "border-2 border-rose-300/90 bg-linear-to-b from-rose-500 to-rose-700 text-white shadow-[0_4px_14px_rgba(244,63,94,0.45)] ring-2 ring-rose-400/50 hover:brightness-110 active:scale-95"
                              : "border-2 border-teal-300/85 bg-linear-to-b from-teal-500 to-emerald-800 text-white shadow-[0_4px_14px_rgba(20,184,166,0.4)] ring-2 ring-teal-300/45 hover:brightness-110 active:scale-95",
                        ].join(" ")}
                      >
                        {rank}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
