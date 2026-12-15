import { EVENT_NEUTRAL_COLOR, INTENSITY_COLORS, type CgmEvent } from "../types";
import { escapeHtml, number } from "./presentation";
import { stampLabel } from "./time";

export const isFood = (e: CgmEvent) => /comida|meal|food/i.test(e.category);
export function eventKind(e: CgmEvent) {
  if (/despert|levant|wake/i.test(e.label)) return "wake";
  if (/sueño|dormir|acostar|sleep/i.test(`${e.category} ${e.label}`))
    return "sleep";
  if (isFood(e)) return "food";
  if (/actividad|ejercicio|exercise|activity/i.test(e.category))
    return "exercise";
  return "other";
}
export function eventColor(e: CgmEvent) {
  const kind = eventKind(e);
  return kind === "wake"
    ? "#80b7db"
    : kind === "sleep"
      ? "#493568"
      : e.intensity
        ? INTENSITY_COLORS[e.intensity]
        : EVENT_NEUTRAL_COLOR;
}
const paths = {
  wake: '<circle cx="12" cy="12" r="4.6"/><path fill="none" stroke="currentColor" stroke-width="1.5" d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  sleep: '<path d="M20.5 14.5A9 9 0 0 1 9.5 3.5a9 9 0 1 0 11 11Z"/>',
  food: '<circle cx="12" cy="12" r="6.7"/><circle cx="12" cy="12" r="4.5" fill="none" stroke="white" stroke-width=".9"/><path stroke-width=".6" d="M1 3h1v4h1V3h1v5c0 1-.5 1.5-1.5 1.7V21h-1V9.7C.5 9.5 0 9 0 8V3h1Zm21 0c-1.3 2.1-1.8 4.7-1.8 8h1.3v10H23V3Z"/>',
  exercise:
    '<g transform="rotate(-35 12 12)"><rect x="6" y="10.5" width="12" height="3" rx=".6"/><rect x="3" y="6" width="4" height="12" rx="1"/><rect x="17" y="6" width="4" height="12" rx="1"/><path d="M1 9h2v6H1Zm20 0h2v6h-2Z"/></g>',
  other: '<path d="m12 3 9 9-9 9-9-9Z"/>',
};
export function eventIcon(e: CgmEvent) {
  return (
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="-1 -1 26 26" color="${eventColor(e)}" fill="${eventColor(e)}" stroke="#344151" stroke-opacity=".7" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round">${paths[eventKind(e)]}</svg>`,
    )
  );
}
export function nutritionSummary(e: Pick<CgmEvent, "kcal" | "carbsG">) {
  const parts: string[] = [];
  if (e.kcal !== undefined) parts.push(`~${number(e.kcal, 0)} kcal`);
  if (e.carbsG !== undefined) parts.push(`~${number(e.carbsG, 0)} g HdC`);
  return parts.join(" / ");
}
export function eventTooltip(e: CgmEvent) {
  const summary = nutritionSummary(e);
  return `<strong>${escapeHtml(e.category)} · ${escapeHtml(e.label)}</strong><br/>${escapeHtml(stampLabel(e.timestamp))}${summary ? ` · ${escapeHtml(summary)}` : ""}`;
}
export function dailyNutrition(events: CgmEvent[]) {
  const food = events.filter(isFood);
  if (!food.length) return "";
  const kcal = food.filter((e) => e.kcal !== undefined);
  const carbs = food.filter((e) => e.carbsG !== undefined);
  const summary = nutritionSummary({
    kcal: kcal.length ? kcal.reduce((sum, e) => sum + e.kcal!, 0) : undefined,
    carbsG: carbs.length
      ? carbs.reduce((sum, e) => sum + e.carbsG!, 0)
      : undefined,
  });
  if (!summary) return "";
  return (
    summary +
    (kcal.length < food.length || carbs.length < food.length
      ? " (parcial)"
      : "")
  );
}
