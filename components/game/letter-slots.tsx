import { useRef } from "react";

import type { LetterChange, RoundPhase } from "@/game/types";

type LetterSlotsProps = {
  letters: readonly string[];
  typedAnswer: string;
  editableLength: number;
  phase: RoundPhase;
  revealedIndexes: readonly number[];
  lastChange: LetterChange | null;
  incorrectAttempts: number;
  onChange: (value: string) => void;
};

export function LetterSlots({
  letters,
  typedAnswer,
  editableLength,
  phase,
  revealedIndexes,
  lastChange,
  incorrectAttempts,
  onChange,
}: LetterSlotsProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <div
        key={incorrectAttempts}
        className={`relative flex justify-center gap-1.5 sm:gap-2 ${
          phase === "incorrect" ? "animate-answer-shake" : ""
        }`}
        onClick={() => inputRef.current?.focus()}
      >
        <input
          ref={inputRef}
          type="text"
          inputMode="text"
          enterKeyHint="done"
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          autoFocus
          aria-label="Escribí el nombre de la marca"
          aria-describedby="answer-status"
          value={typedAnswer}
          maxLength={editableLength}
          disabled={phase === "correct"}
          onChange={(event) => onChange(event.target.value)}
          className="absolute inset-0 z-10 h-full w-full cursor-text text-base opacity-[0.01] disabled:cursor-default"
        />

        {letters.map((letter, index) => {
          const isRevealed = revealedIndexes.includes(index);
          const isChanged = lastChange?.index === index;

          return (
            <span
              key={`${index}-${lastChange?.sequence ?? 0}`}
              aria-hidden="true"
              className={`grid h-12 min-w-0 flex-1 place-items-center rounded-xl border text-lg font-black uppercase transition-colors duration-200 sm:h-14 sm:max-w-12 sm:text-xl ${
                phase === "correct"
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : phase === "incorrect"
                    ? "border-rose-300 bg-rose-50 text-rose-800"
                    : isRevealed
                      ? "border-amber-300 bg-amber-50 text-amber-800"
                      : "border-slate-250 bg-white text-slate-900"
              } ${
                isChanged && lastChange.kind === "delete"
                  ? "animate-letter-delete"
                  : isChanged
                    ? "animate-letter-write"
                    : ""
              }`}
            >
              {letter}
            </span>
          );
        })}
      </div>

      <p
        id="answer-status"
        aria-live="polite"
        className={`mt-3 min-h-5 text-center text-sm font-medium ${
          phase === "incorrect" ? "text-rose-600" : "text-slate-500"
        }`}
      >
        {phase === "incorrect"
          ? "No es esa marca. Podés borrar y probar de nuevo."
          : phase === "playing"
            ? "Tocá los casilleros y escribí tu respuesta."
            : "¡Correcto!"}
      </p>
    </div>
  );
}
