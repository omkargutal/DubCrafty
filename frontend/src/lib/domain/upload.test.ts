import { describe, expect, it } from "vitest";
import { MAX_UPLOAD_BYTES, formatBytes, nameFromFile, validateVideoFile } from "./index";

describe("validateVideoFile", () => {
  it("accepts the video types the engine allows, in any case", () => {
    for (const name of ["a.mp4", "b.MOV", "c.m4v", "d.mkv", "e.webm", "f.AVI"]) {
      expect(validateVideoFile({ name, size: 1000 })).toBeNull();
    }
  });

  it("says what is wrong and what to do", () => {
    expect(validateVideoFile({ name: "notes.txt", size: 10 })).toBe(
      "That file type isn't supported. Use MP4, MOV, MKV or WebM.",
    );
    expect(validateVideoFile({ name: "noextension", size: 10 })).toMatch(/isn't supported/);
    expect(validateVideoFile({ name: "big.mp4", size: 3.1 * 1024 ** 3 })).toBe(
      "That video is 3.1 GB. The limit is 2 GB. Try compressing it first.",
    );
    expect(validateVideoFile({ name: "empty.mp4", size: 0 })).toMatch(/empty/);
  });

  it("allows exactly 2 GB and rejects one byte more", () => {
    expect(validateVideoFile({ name: "ok.mp4", size: MAX_UPLOAD_BYTES })).toBeNull();
    expect(validateVideoFile({ name: "no.mp4", size: MAX_UPLOAD_BYTES + 1 })).toMatch(/limit is 2 GB/);
  });
});

describe("formatBytes and nameFromFile", () => {
  it("formats sizes for people", () => {
    expect(formatBytes(2048)).toBe("2 KB");
    expect(formatBytes(84 * 1024 ** 2)).toBe("84 MB");
    expect(formatBytes(1.5 * 1024 ** 2)).toBe("1.5 MB");
    expect(formatBytes(2.2 * 1024 ** 3)).toBe("2.2 GB");
  });

  it("suggests a project name from the file name", () => {
    expect(nameFromFile("Self intro.mp4")).toBe("Self intro");
    expect(nameFromFile("my.holiday.video.MOV")).toBe("my.holiday.video");
    expect(nameFromFile(".mp4")).toBe(".mp4");
  });
});
