import type { CSSProperties, ReactNode } from "react";
import type { City } from "@/lib/api";

/**
 * Gives a city's pages their own look: overrides the colour variables from globals.css
 * (background, accent, soft accent, lines) for everything inside, using the theme stored for the city.
 * Cities without a theme keep the default colours.
 */
export function CityTheme({ city, children }: { city: City; children: ReactNode }) {
  const t = city.theme;
  const style = t
    ? ({
        "--background": t.background,
        "--accent": t.accent,
        "--accent-soft": t.accentSoft,
        "--line": `color-mix(in srgb, ${t.accent} 18%, #ffffff)`,
        backgroundColor: t.background,
      } as CSSProperties)
    : undefined;

  return (
    <div style={style} className="flex-1 bg-background" data-city-theme={city.slug}>
      {children}
    </div>
  );
}
