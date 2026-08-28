import { getBrandById } from "@/src/data/brands";
import type { GameRound, ResolvedRound } from "@/game/types";

export const rounds = [
  {
    id: "mock-round-1",
    brandId: "mercado-libre",
    logoMask: {
      columns: 4,
      rows: 2,
      revealOrder: [0, 7, 2, 5, 1, 6, 3, 4],
      initialVisibleTiles: 3,
    },
  },
  {
    id: "mock-round-2",
    brandId: "ypf",
    logoMask: {
      columns: 4,
      rows: 2,
      revealOrder: [1, 6, 3, 4, 0, 7, 2, 5],
      initialVisibleTiles: 3,
    },
  },
  {
    id: "mock-round-3",
    brandId: "arcor",
    logoMask: {
      columns: 4,
      rows: 2,
      revealOrder: [0, 5, 3, 6, 1, 7, 2, 4],
      initialVisibleTiles: 3,
    },
  },
] as const satisfies readonly GameRound[];

export const resolvedRounds: readonly ResolvedRound[] = rounds.map(
  (round) => ({
    ...round,
    brand: getBrandById(round.brandId),
  }),
);
