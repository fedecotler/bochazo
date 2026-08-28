import { GameBoard } from "@/components/game/game-board";

export default function Home() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-6 sm:px-8 sm:py-10">
      <div
        aria-hidden="true"
        className="absolute -left-24 top-[-6rem] size-72 rounded-full bg-sky-200/55 blur-3xl sm:size-96"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-28 -right-20 size-80 rounded-full bg-amber-200/45 blur-3xl sm:size-[28rem]"
      />

      <GameBoard />
    </main>
  );
}
