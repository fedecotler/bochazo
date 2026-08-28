"use client";

import { useReducer } from "react";

import type { GameState, ResolvedRound } from "@/game/types";
import {
  getBrandAnswer,
  getCanonicalLetters,
  isAnswerCorrect,
  sanitizeTypedAnswer,
} from "@/game/validation";

type GameAction =
  | { type: "input"; value: string; round: ResolvedRound }
  | { type: "next"; nextRound: ResolvedRound | null }
  | { type: "restart"; firstRound: ResolvedRound }
  | { type: "reveal-letter"; round: ResolvedRound }
  | { type: "reveal-logo"; round: ResolvedRound };

function getInitialState(firstRound: ResolvedRound): GameState {
  return {
    roundIndex: 0,
    typedAnswer: "",
    phase: "playing",
    revealedLetterIndexes: [],
    logoRevealStep: firstRound.logoMask.initialVisibleTiles,
    incorrectAttempts: 0,
    lastLetterChange: null,
    isFinished: false,
  };
}

function getEditableIndexes(
  answerLength: number,
  revealedIndexes: readonly number[],
): readonly number[] {
  return Array.from({ length: answerLength }, (_, index) => index).filter(
    (index) => !revealedIndexes.includes(index),
  );
}

function composeCandidate(
  typedAnswer: string,
  canonicalLetters: readonly string[],
  revealedIndexes: readonly number[],
): string {
  const typedLetters = Array.from(typedAnswer);
  let typedIndex = 0;

  return canonicalLetters
    .map((canonicalLetter, index) => {
      if (revealedIndexes.includes(index)) return canonicalLetter;

      const letter = typedLetters[typedIndex] ?? "";
      typedIndex += 1;
      return letter;
    })
    .join("");
}

function evaluateAnswer(
  typedAnswer: string,
  round: ResolvedRound,
  revealedIndexes: readonly number[],
): GameState["phase"] {
  const answer = getBrandAnswer(round.brand);
  const canonicalLetters = getCanonicalLetters(answer);
  const editableLength = canonicalLetters.length - revealedIndexes.length;

  if (Array.from(typedAnswer).length < editableLength) return "playing";

  const candidate = composeCandidate(
    typedAnswer,
    canonicalLetters,
    revealedIndexes,
  );

  return isAnswerCorrect(candidate, answer)
    ? "correct"
    : "incorrect";
}

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "input": {
      if (state.phase === "correct" || state.isFinished) return state;

      const answerLength = getCanonicalLetters(
        getBrandAnswer(action.round.brand),
      ).length;
      const editableIndexes = getEditableIndexes(
        answerLength,
        state.revealedLetterIndexes,
      );
      const nextValue = sanitizeTypedAnswer(
        action.value,
        editableIndexes.length,
      );
      const previousLength = Array.from(state.typedAnswer).length;
      const nextLength = Array.from(nextValue).length;
      const isWriting = nextLength > previousLength;
      const changedTypedIndex = isWriting ? nextLength - 1 : previousLength - 1;
      const changedSlotIndex = editableIndexes[changedTypedIndex];
      const phase = evaluateAnswer(
        nextValue,
        action.round,
        state.revealedLetterIndexes,
      );

      return {
        ...state,
        typedAnswer: nextValue,
        phase,
        logoRevealStep:
          phase === "correct"
            ? action.round.logoMask.revealOrder.length
            : state.logoRevealStep,
        incorrectAttempts:
          phase === "incorrect"
            ? state.incorrectAttempts + 1
            : state.incorrectAttempts,
        lastLetterChange:
          changedSlotIndex === undefined || nextLength === previousLength
            ? state.lastLetterChange
            : {
                index: changedSlotIndex,
                kind: isWriting ? "write" : "delete",
                sequence: (state.lastLetterChange?.sequence ?? 0) + 1,
              },
      };
    }

    case "next": {
      if (!action.nextRound) {
        return { ...state, isFinished: true };
      }

      return {
        ...getInitialState(action.nextRound),
        roundIndex: state.roundIndex + 1,
      };
    }

    case "restart":
      return getInitialState(action.firstRound);

    case "reveal-letter": {
      if (state.phase === "correct" || state.isFinished) return state;

      const canonicalLetters = getCanonicalLetters(
        getBrandAnswer(action.round.brand),
      );
      const editableIndexes = getEditableIndexes(
        canonicalLetters.length,
        state.revealedLetterIndexes,
      );
      const typedLetters = Array.from(state.typedAnswer);
      const candidate = composeCandidate(
        state.typedAnswer,
        canonicalLetters,
        state.revealedLetterIndexes,
      );
      const indexToReveal =
        editableIndexes.find(
          (index) => candidate[index] !== canonicalLetters[index],
        ) ?? editableIndexes[0];

      if (indexToReveal === undefined) return state;

      const typedIndexToRemove = editableIndexes.indexOf(indexToReveal);
      if (typedIndexToRemove < typedLetters.length) {
        typedLetters.splice(typedIndexToRemove, 1);
      }

      const revealedLetterIndexes = [
        ...state.revealedLetterIndexes,
        indexToReveal,
      ].sort((a, b) => a - b);
      const typedAnswer = typedLetters.join("");
      const phase = evaluateAnswer(
        typedAnswer,
        action.round,
        revealedLetterIndexes,
      );

      return {
        ...state,
        typedAnswer,
        revealedLetterIndexes,
        phase,
        logoRevealStep:
          phase === "correct"
            ? action.round.logoMask.revealOrder.length
            : state.logoRevealStep,
        lastLetterChange: {
          index: indexToReveal,
          kind: "reveal",
          sequence: (state.lastLetterChange?.sequence ?? 0) + 1,
        },
      };
    }

    case "reveal-logo":
      return {
        ...state,
        logoRevealStep: Math.min(
          state.logoRevealStep + 1,
          action.round.logoMask.revealOrder.length,
        ),
      };
  }
}

export function useGameEngine(
  rounds: readonly ResolvedRound[],
) {
  if (rounds.length === 0) {
    throw new Error("El juego necesita al menos una ronda.");
  }

  const [state, dispatch] = useReducer(
    gameReducer,
    rounds[0],
    getInitialState,
  );
  const currentRound =
    rounds[state.roundIndex] ?? rounds[0];
  const canonicalLetters = getCanonicalLetters(
    getBrandAnswer(currentRound.brand),
  );
  const editableIndexes = getEditableIndexes(
    canonicalLetters.length,
    state.revealedLetterIndexes,
  );
  const typedLetters = Array.from(state.typedAnswer);
  const slotLetters = canonicalLetters.map((letter, index) => {
    if (state.revealedLetterIndexes.includes(index)) return letter;
    const editableIndex = editableIndexes.indexOf(index);
    return typedLetters[editableIndex] ?? "";
  });

  return {
    state,
    currentRound,
    slotLetters,
    answerLength: canonicalLetters.length,
    editableLength: editableIndexes.length,
    progress: {
      current: state.roundIndex + 1,
      total: rounds.length,
    },
    setTypedAnswer: (value: string) =>
      dispatch({ type: "input", value, round: currentRound }),
    nextRound: () =>
      dispatch({
        type: "next",
        nextRound: rounds[state.roundIndex + 1] ?? null,
      }),
    restart: () =>
      dispatch({ type: "restart", firstRound: rounds[0] }),
    hints: {
      revealLetter: () =>
        dispatch({ type: "reveal-letter", round: currentRound }),
      revealLogoPart: () =>
        dispatch({ type: "reveal-logo", round: currentRound }),
    },
  };
}
