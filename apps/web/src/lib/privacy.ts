import type { Contributor } from "../types/api";

export function publicContributorName(contributor: Contributor | undefined, fallback = "ບໍ່ລະບຸ"): string {
  if (!contributor) return fallback;
  if (contributor.privacy_mode === "anonymous") return "ບໍ່ປະສົງອອກນາມ";
  if (contributor.privacy_mode === "alias") return contributor.public_alias?.trim() || fallback;
  return contributor.display_name;
}
