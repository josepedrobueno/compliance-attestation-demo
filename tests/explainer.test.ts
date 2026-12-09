import { describe, expect, it } from "vitest";
import { EXPLAINER_DURATION_SECONDS, EXPLAINER_SCENES } from "../lib/explainer-script";

describe("explainer", () => {
  it("runs between 30 and 60 seconds and covers the workflow", () => {
    expect(EXPLAINER_DURATION_SECONDS).toBeGreaterThanOrEqual(30);
    expect(EXPLAINER_DURATION_SECONDS).toBeLessThanOrEqual(60);
    expect(EXPLAINER_DURATION_SECONDS).toBe(EXPLAINER_SCENES.reduce((sum, scene) => sum + scene.seconds, 0));
    const narration = EXPLAINER_SCENES.map((scene) => scene.narration).join(" ");
    expect(narration).toMatch(/in scope/i);
    expect(narration).toMatch(/exception/i);
    expect(narration).toMatch(/exemption/i);
    expect(narration).toMatch(/comment/i);
    expect(narration).toMatch(/supersede/i);
    expect(narration).toMatch(/365/);
    expect(narration).toMatch(/expired/i);
    expect(narration).toMatch(/department/i);
  });
});
