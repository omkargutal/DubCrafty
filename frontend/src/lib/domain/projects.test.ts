import { describe, expect, it } from "vitest";
import {
  JOB_STATUSES,
  filterProjects,
  nextStepFor,
  projectHref,
  statusCounts,
  type ProjectLike,
} from "./index";

const p = (over: Partial<ProjectLike> = {}): ProjectLike => ({
  id: "a1b2c3d4e5f6",
  name: "Product demo",
  status: "draft",
  lines: 0,
  renders: 0,
  video: { duration: 72 },
  target_langs: ["hi"],
  updated: 100,
  ...over,
});

describe("nextStepFor", () => {
  it("names the obvious next step for every status", () => {
    expect(nextStepFor(p({ status: "draft" }))).toEqual({
      kind: "link",
      label: "Continue setup",
      href: "/projects/a1b2c3d4e5f6/setup",
    });
    expect(nextStepFor(p({ status: "processing" }))).toMatchObject({
      label: "View progress",
      href: "/projects/a1b2c3d4e5f6",
    });
    expect(nextStepFor(p({ status: "queued" }))).toMatchObject({ label: "View progress" });
    expect(nextStepFor(p({ status: "completed", renders: 2 }))).toMatchObject({
      label: "View result",
      href: "/projects/a1b2c3d4e5f6/result",
    });
    expect(nextStepFor(p({ status: "cancelled" }))).toMatchObject({ label: "Open" });
  });

  it("opens the script until there is a version, then the result", () => {
    expect(nextStepFor(p({ status: "review_required", renders: 0 }))).toMatchObject({
      label: "Review script",
    });
    expect(nextStepFor(p({ status: "review_required", renders: 1 }))).toMatchObject({ label: "View result" });
  });

  it("offers to retry an import that failed, but just opens a project that failed later", () => {
    expect(nextStepFor(p({ status: "failed", video: null }))).toEqual({
      kind: "retry-import",
      label: "Retry import",
    });
    expect(nextStepFor(p({ status: "failed" }))).toMatchObject({ kind: "link", label: "Open" });
  });

  it("covers every one of the seven statuses", () => {
    for (const status of JOB_STATUSES) expect(nextStepFor(p({ status })).label).toBeTruthy();
  });

  it("builds project links", () => {
    expect(projectHref("x")).toBe("/projects/x");
    expect(projectHref("x", "script")).toBe("/projects/x/script");
  });
});

describe("filterProjects and statusCounts", () => {
  const list = [
    p({ id: "1", name: "Self intro, English", status: "review_required", updated: 300 }),
    p({ id: "2", name: "Product demo", status: "processing", updated: 500 }),
    p({ id: "3", name: "Launch announcement", status: "completed", updated: 100 }),
    p({ id: "4", name: "Podcast clip", status: "draft", updated: 200 }),
  ];

  it("sorts by last edited, newest first", () => {
    expect(filterProjects(list).map((x) => x.id)).toEqual(["2", "1", "4", "3"]);
  });

  it("searches names without regard to case or surrounding spaces", () => {
    expect(filterProjects(list, { query: "  PRO " }).map((x) => x.name)).toEqual(["Product demo"]);
    expect(filterProjects(list, { query: "zzz" })).toEqual([]);
    const byName = filterProjects(list, { sort: "name" }).map((x) => x.name);
    expect(byName).toEqual(
      [...byName].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" })),
    );
  });

  it("filters by overall status and combines with search", () => {
    expect(filterProjects(list, { status: "completed" }).map((x) => x.id)).toEqual(["3"]);
    expect(filterProjects(list, { status: "draft", query: "intro" })).toEqual([]);
  });

  it("counts per status for the chips", () => {
    expect(statusCounts(list)).toMatchObject({
      all: 4,
      review_required: 1,
      processing: 1,
      completed: 1,
      draft: 1,
    });
    expect(statusCounts(list).failed).toBeUndefined();
  });

  it("does not modify the list it is given", () => {
    const copy = [...list];
    filterProjects(list, { query: "p" });
    expect(list).toEqual(copy);
  });
});
