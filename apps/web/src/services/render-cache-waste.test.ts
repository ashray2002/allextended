import { describe, expect, it, vi } from "vitest";

vi.mock("./render-cache-service", async (importOriginal) => {
  const mod = await importOriginal<typeof import("./render-cache-service")>();
  return { wastedCacheRanges: mod.wastedCacheRanges };
});

describe("AllExtended: render cache waste", () => {
  it("frees plain-media stretches and everything past the end of the edit", async () => {
    const { wastedCacheRanges } = await import("./render-cache-service");
    const ranges = wastedCacheRanges(
      [
        { start: 0, end: 5, level: "none" },
        { start: 5, end: 8, level: "heavy" },
        { start: 8, end: 10, level: "cached" },
        { start: 10, end: 20, level: "none" },
      ],
      30,
    );
    expect(ranges[0]).toEqual({ start: 0, end: 5 });
    expect(ranges[1]).toEqual({ start: 10, end: 20 });
    expect(ranges[2].start).toBeCloseTo(20 + 1 / 30);
    expect(ranges).toHaveLength(3);
  });
});
