import { colors } from "./tokens";

export type BrandKey = "iyal" | "blooms";

export interface BrandDefinition {
  id: BrandKey;
  name: string;
  tagline: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  logoStatus: "PENDING / TBD";
}

export const brands: Record<BrandKey, BrandDefinition> = {
  iyal: {
    id: "iyal",
    name: "IYAL CLOTHING",
    tagline: "NATURALLY YOU.",
    description:
      "Calm, minimal, everyday silhouettes crafted in warm earthy tones.",
    primaryColor: colors.iyalPrimary,
    secondaryColor: colors.iyalEarth,
    logoStatus: "PENDING / TBD",
  },
  blooms: {
    id: "blooms",
    name: "BLOOMS FASHION HAVEN",
    tagline: "Every Style Blooms. Every Individual Shines.",
    description:
      "Refined, contemporary lifestyle essentials pairing rich tones with clean lines.",
    primaryColor: colors.bloomsPrimary,
    secondaryColor: colors.bloomsDeep,
    logoStatus: "PENDING / TBD",
  },
};

export const brandKeys: BrandKey[] = ["iyal", "blooms"];

export function isBrandKey(value: string): value is BrandKey {
  return value === "iyal" || value === "blooms";
}

export const storeName = "FASHION HAVEN";
