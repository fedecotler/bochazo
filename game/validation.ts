import type { BrandAnswer } from "@/game/types";
import type { Brand } from "@/src/types/brand";

export function normalizeAnswer(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}]/gu, "")
    .toLocaleUpperCase("es-AR");
}

export function sanitizeTypedAnswer(value: string, maxLength: number): string {
  return Array.from(normalizeAnswer(value)).slice(0, maxLength).join("");
}

export function getCanonicalLetters(answer: BrandAnswer): readonly string[] {
  return Array.from(normalizeAnswer(answer.canonical));
}

export function getBrandAnswer(brand: Brand): BrandAnswer {
  return {
    canonical: brand.name,
    accepted: brand.aliases,
  };
}

export function isAnswerCorrect(
  candidate: string,
  answer: BrandAnswer,
): boolean {
  const normalizedCandidate = normalizeAnswer(candidate);
  const validAnswers = [answer.canonical, ...answer.accepted];

  return validAnswers.some(
    (validAnswer) => normalizeAnswer(validAnswer) === normalizedCandidate,
  );
}
