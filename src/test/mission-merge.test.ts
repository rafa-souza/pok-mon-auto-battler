import { describe, expect, it } from "vitest";
import { mergeClears } from "@/game/missions";
describe("mergeClears", () => {
  it("keeps the best star from device or account", () => {
    expect(mergeClears({ devimon: 2, etemon: 0, myotismon: 1 }, { devimon: 1, etemon: 3 }))
      .toEqual({ devimon: 2, etemon: 3, myotismon: 1 });
  });
});
