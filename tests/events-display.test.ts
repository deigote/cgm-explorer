import { describe, it, expect } from "vitest";
import { parseEvents } from "../src/lib/parsers";
import {
  dailyNutrition,
  eventColor,
  eventKind,
  eventTooltip,
} from "../src/lib/eventPresentation";
import type { CgmEvent } from "../src/types";
const base: CgmEvent = {
  id: "e",
  timestamp: Date.UTC(2026, 11, 1, 7, 43),
  category: "Comida",
  label: "Café y bizcocho",
  comment: "Detalle largo: fórmula y procedencia",
};
describe("optional nutrition fields", () => {
  it("preserves legacy imports and distinguishes missing from zero", () => {
    expect(
      parseEvents("timestamp,category,label\n2026-12-01T08:00,Comida,Café")
        .events[0].kcal,
    ).toBeUndefined();
    const r = parseEvents(
      "timestamp,category,label,kcal_est,carbs_g_est\n2026-12-01T08:00,Comida,Café,0,0\n2026-12-01T09:00,Comida,Huevo,150,",
    );
    expect(r.events[0]).toMatchObject({ kcal: 0, carbsG: 0 });
    expect(r.events[1].carbsG).toBeUndefined();
  });
  it("keeps valid events but reports invalid nutrition rather than making it zero", () => {
    const r = parseEvents(
      "timestamp,category,kcal_est,carbs_g_est\n2026-12-01T08:00,Comida,-1,no",
    );
    expect(r.events).toHaveLength(1);
    expect(r.events[0].kcal).toBeUndefined();
    expect(r.warnings).toHaveLength(2);
  });
  it("deduplication includes nutrition so different amounts are not silently lost", () => {
    const r = parseEvents(
      "timestamp,category,kcal_est\n2026-12-01T08:00,Comida,100\n2026-12-01T08:00,Comida,200",
    );
    expect(r.events).toHaveLength(2);
  });
});
describe("event summaries", () => {
  it("shows nutrition, escapes labels and omits the detailed calculation", () => {
    const html = eventTooltip({
      ...base,
      label: "<img>",
      kcal: 240,
      carbsG: 31,
    });
    expect(html).toContain("&lt;img&gt;");
    expect(html).toContain("~240 kcal / ~31 g HdC");
    expect(html).not.toContain(base.comment);
  });
  it("totals food only and marks missing nutrient data as partial", () => {
    expect(
      dailyNutrition([
        { ...base, kcal: 200, carbsG: 20 },
        { ...base, id: "b", kcal: 100, carbsG: 10 },
        { ...base, category: "Ejercicio", kcal: 999 },
      ]),
    ).toBe("~300 kcal / ~30 g HdC");
    expect(dailyNutrition([{ ...base, kcal: 100 }, base])).toContain(
      "(parcial)",
    );
    expect(dailyNutrition([base])).toBe("");
  });
  it("uses fixed sleep and wake colors regardless of intensity", () => {
    const wake = {
      ...base,
      category: "Sueño",
      label: "Despertar",
      intensity: "alta" as const,
    };
    const sleep = { ...wake, label: "Dormir" };
    expect(eventKind(wake)).toBe("wake");
    expect(eventKind(sleep)).toBe("sleep");
    expect(eventColor(sleep)).toBe("#493568");
    expect(eventColor(wake)).toBe("#80b7db");
  });
});
