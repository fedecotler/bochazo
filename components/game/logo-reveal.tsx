import Image from "next/image";

import type { LogoMask } from "@/game/types";
import type { Brand } from "@/src/types/brand";

type LogoRevealProps = {
  brand: Brand;
  mask: LogoMask;
  revealStep: number;
  isRevealed: boolean;
};

export function LogoReveal({
  brand,
  mask,
  revealStep,
  isRevealed,
}: LogoRevealProps) {
  const totalTiles = mask.columns * mask.rows;
  const visibleTileIndexes = new Set(
    mask.revealOrder.slice(
      0,
      isRevealed ? mask.revealOrder.length : revealStep,
    ),
  );

  return (
    <div className="relative aspect-[2/1] w-full overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-inner">
      <Image
        src={brand.logo}
        alt={isRevealed ? `Logo de ${brand.name}` : ""}
        fill
        priority
        sizes="(max-width: 640px) calc(100vw - 64px), 448px"
        className="object-contain p-8 sm:p-10"
      />

      {!isRevealed && (
        <span className="sr-only">Logo parcialmente oculto</span>
      )}

      <div
        aria-hidden="true"
        className="absolute inset-0 grid"
        style={{
          gridTemplateColumns: `repeat(${mask.columns}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${mask.rows}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: totalTiles }, (_, index) => (
          <div
            key={index}
            className={`logo-mask-tile transition-opacity duration-500 ease-out ${
              visibleTileIndexes.has(index) ? "opacity-0" : "opacity-100"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
