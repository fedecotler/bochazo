export type BrandPopularity = 1 | 2 | 3 | 4 | 5;

export type Brand = {
  id: string;
  name: string;
  aliases: readonly string[];
  category: string;
  popularity: BrandPopularity;
  logo: string;
  logoSource?: string;
};
