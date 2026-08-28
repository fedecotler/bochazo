import type { Brand } from "@/src/types/brand";

export type LogoMask = {
  columns: number;
  rows: number;
  revealOrder: readonly number[];
  initialVisibleTiles: number;
};

export type BrandAnswer = {
  canonical: string;
  accepted: readonly string[];
};

export type GameRound = {
  id: string;
  brandId: Brand["id"];
  logoMask: LogoMask;
};

export type ResolvedRound = GameRound & {
  brand: Brand;
};

export type RoundPhase = "playing" | "incorrect" | "correct";

export type LetterChange = {
  index: number;
  kind: "write" | "delete" | "reveal";
  sequence: number;
};

export type GameState = {
  roundIndex: number;
  typedAnswer: string;
  phase: RoundPhase;
  revealedLetterIndexes: readonly number[];
  logoRevealStep: number;
  incorrectAttempts: number;
  lastLetterChange: LetterChange | null;
  isFinished: boolean;
};

export type GameHint = "letter" | "logo";
