import { describe, expect, it } from "vitest";
import { formatEta, readyShare } from "./SmoothPlaybackBadge";

const seg = (start: number, end: number, level: "none" | "cached" | "light" | "heavy") =>
  ({ start, end, level, reasons: [] }) as never;

describe("AllExtended: smooth playback badge maths", () => {
  it("counts only the parts that need rendering", () => {
    const share = readyShare([seg(0, 10, "none"), seg(10, 14, "cached"), seg(14, 18, "heavy"), seg(18, 20, "light")]);
    expect(share).toEqual({ needSec: 10, readySec: 4, heavySec: 4 });
  });

  it("says roughly how long is left, in plain words", () => {
    expect(formatEta(0)).toBe("");
    expect(formatEta(12)).toBe("about 10 s left");
    expect(formatEta(150)).toBe("about 3 min left");
    expect(formatEta(4000)).toBe("about 1 h 7 min left");
  });
});
