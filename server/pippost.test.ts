import { describe, expect, it } from "vitest";
import { initialWorkspace } from "../shared/tarezo";
import { ensurePipData, generateEpisode, PIP_CHARACTER_BLOCK, seedPipEpisodes } from "../shared/pippost";
import { applyPipCommand } from "./pippost";

describe("Pip Post domain", () => {
  it("seeds ten planned episodes and a complete first episode", () => {
    const eps = seedPipEpisodes();
    expect(eps).toHaveLength(10);
    expect(eps.every(e => e.status === "planned")).toBe(true);
    expect(eps[0].scenes).toHaveLength(4);
    expect(eps[0].publishTitle).toBe("The Package Was Bigger Than Pip!");
    expect(eps[0].scenes.every(s => s.prompt.startsWith(PIP_CHARACTER_BLOCK))).toBe(true);
    expect(eps[0].scenes.every(s => !/pixar/i.test(s.prompt))).toBe(true);
  });
  it("keeps recipient and package unique in generated episodes", () => {
    const eps = seedPipEpisodes();
    const gen = generateEpisode(eps, 7);
    expect(eps.some(e => e.recipient === gen.recipient)).toBe(false);
    expect(eps.some(e => e.pkg === gen.pkg)).toBe(false);
    expect(gen.scenes).toHaveLength(4);
  });
  it("moves to quality check when all scenes uploaded and blocks during emergency", () => {
    const ws = initialWorkspace();
    ws.pipData = ensurePipData();
    let next = applyPipCommand(ws, { type: "pipSetStatus", episodeId: "pip-ep-1", status: "awaiting-generation" });
    for (const s of next.pipData!.episodes[0].scenes) {
      next = applyPipCommand(next, { type: "pipMarkSceneUploaded", episodeId: "pip-ep-1", sceneId: s.id, fileName: "scene.mp4" });
    }
    expect(next.pipData!.episodes[0].status).toBe("quality-check");
    next.settings.emergencyStop = true;
    expect(() => applyPipCommand(next, { type: "pipSetStatus", episodeId: "pip-ep-1", status: "planned" })).toThrow();
  });
  it("requires full quality checklist before ready-to-publish", () => {
    const ws = initialWorkspace();
    ws.pipData = ensurePipData();
    const quality = { colors: true, sock: true, noText: true, noLimbs: true, noWatermark: true, aspect: true };
    const next = applyPipCommand(ws, { type: "pipSaveQuality", episodeId: "pip-ep-1", quality, madeForKids: "yes" });
    expect(next.pipData!.episodes[0].status).toBe("ready-to-publish");
    expect(next.pipData!.episodes[0].madeForKids).toBe("yes");
  });
});
