"use client";

import { useGameEngine } from "@/game/use-game-engine";
import { resolvedRounds } from "@/src/data/rounds";

import { LetterSlots } from "./letter-slots";
import { LogoReveal } from "./logo-reveal";

export function GameBoard() {
  const game = useGameEngine(resolvedRounds);
  const { state, currentRound } = game;

  if (state.isFinished) {
    return (
      <section className="relative w-full max-w-lg rounded-[2rem] border border-white/80 bg-white/80 px-6 py-12 text-center shadow-[0_24px_80px_-32px_rgba(15,23,42,0.35)] backdrop-blur-xl sm:px-10">
        <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-emerald-100 text-3xl">
          ✓
        </div>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.22em] text-sky-700">
          Demo completada
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
          Reconociste todas las marcas
        </h1>
        <p className="mx-auto mt-4 max-w-sm leading-7 text-slate-600">
          El núcleo de rondas ya está funcionando con datos locales.
        </p>
        <button
          type="button"
          onClick={game.restart}
          className="mt-8 min-h-12 w-full rounded-2xl bg-slate-950 px-5 py-3 font-bold text-white transition hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950"
        >
          Volver a jugar
        </button>
      </section>
    );
  }

  return (
    <section className="relative w-full max-w-lg rounded-[2rem] border border-white/80 bg-white/80 p-5 shadow-[0_24px_80px_-32px_rgba(15,23,42,0.35)] backdrop-blur-xl sm:p-8">
      <header className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-sky-500 font-black text-white shadow-sm">
            B<span className="text-amber-300">.</span>
          </span>
          <div>
            <p className="text-sm font-black leading-none text-slate-950">
              Bochazo
            </p>
            <p className="mt-1 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-slate-500">
              Marcas argentinas
            </p>
          </div>
        </div>
        <p className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold tabular-nums text-slate-600">
          {game.progress.current} / {game.progress.total}
        </p>
      </header>

      <LogoReveal
        key={currentRound.id}
        brand={currentRound.brand}
        mask={currentRound.logoMask}
        revealStep={state.logoRevealStep}
        isRevealed={state.phase === "correct"}
      />

      <div className="mt-7">
        <p className="mb-4 text-center text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
          ¿Qué marca es?
        </p>
        <LetterSlots
          key={currentRound.id}
          letters={game.slotLetters}
          typedAnswer={state.typedAnswer}
          editableLength={game.editableLength}
          phase={state.phase}
          revealedIndexes={state.revealedLetterIndexes}
          lastChange={state.lastLetterChange}
          incorrectAttempts={state.incorrectAttempts}
          onChange={game.setTypedAnswer}
        />
      </div>

      {state.phase === "correct" && (
        <div className="mt-5 animate-result-in rounded-2xl bg-emerald-50 p-4 text-center ring-1 ring-emerald-200">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
            Marca descubierta
          </p>
          <h1 className="mt-1 text-2xl font-black text-emerald-950">
            {currentRound.brand.name}
          </h1>
          <button
            type="button"
            onClick={game.nextRound}
            className="mt-4 min-h-12 w-full rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            Siguiente marca
          </button>
        </div>
      )}
    </section>
  );
}
