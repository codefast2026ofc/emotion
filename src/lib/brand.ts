import fs from "fs";
import path from "path";

export interface BrandLogoFiles {
  lightSrc: string | null;
  darkSrc: string | null;
}

export function detectOfficialLogoFiles(): BrandLogoFiles {
  const brandDir = path.join(process.cwd(), "public", "brand");
  const candidates = (names: string[]): string | null => {
    for (const file of names) {
      if (fs.existsSync(path.join(brandDir, file))) {
        return `/brand/${file}`;
      }
    }
    return null;
  };

  return {
    lightSrc: candidates([
      "logo-light.svg",
      "logo-white.svg",
      "logo.svg",
      "logo-light.png",
      "logo-white.png",
      "logo.png",
      "logo-light.webp",
      "logo.webp",
    ]),
    darkSrc: candidates([
      "logo-dark.svg",
      "logo-black.svg",
      "logo.svg",
      "logo-dark.png",
      "logo-black.png",
      "logo.png",
    ]),
  };
}
