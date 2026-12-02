import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Stepper, TabBar, Table, Tabs, VideoCard, type Column, type SortState, type StepItem } from "./index";

describe("Tabs", () => {
  const tabs = [
    { id: "hi", label: "Hindi", content: <p>Hindi script</p> },
    { id: "mr", label: "Marathi", content: <p>Marathi script</p> },
    { id: "fr", label: "French", content: <p>French script</p> },
  ];

  it("exposes tablist semantics with one tab stop", () => {
    render(<Tabs label="Target language" tabs={tabs} />);
    expect(screen.getByRole("tablist", { name: "Target language" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Hindi" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Marathi" })).toHaveAttribute("tabindex", "-1");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Hindi script");
  });

  it("moves with arrows, Home and End", async () => {
    render(<Tabs label="Target language" tabs={tabs} />);
    screen.getByRole("tab", { name: "Hindi" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Marathi" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Marathi script");
    await userEvent.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "French" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Hindi" })).toHaveFocus();
  });
});

describe("Stepper and TabBar", () => {
  const steps: StepItem[] = [
    { id: "setup", label: "Setup", href: "/p/1/setup", state: "done" },
    { id: "script", label: "Script", href: "/p/1/script", state: "current" },
    {
      id: "result",
      label: "Result",
      href: "/p/1/result",
      state: "locked",
      lockedReason: "Dub at least one language first",
    },
  ];

  it("marks the current step and explains a locked one", () => {
    render(<Stepper steps={steps} />);
    const nav = screen.getByRole("navigation", { name: "Project steps" });
    expect(within(nav).getByRole("link", { name: "Script" })).toHaveAttribute("aria-current", "step");
    expect(within(nav).getByRole("link", { name: "Setup" })).toHaveAttribute("href", "/p/1/setup");
    const locked = within(nav).getByText("Result").closest("[aria-disabled]")!;
    expect(locked).toHaveAttribute("aria-disabled", "true");
    expect(locked).toHaveTextContent("Dub at least one language first");
  });

  it("the phone bar offers the same steps", () => {
    render(<TabBar steps={steps} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });
});

type Row = { line: number; speed: number; fit: string };
const columns: Column<Row>[] = [
  { key: "line", header: "Line", render: (r) => r.line, sortable: true },
  { key: "speed", header: "Speed", render: (r) => `${r.speed}×`, align: "end", sortable: true },
  { key: "fit", header: "Fit", render: (r) => r.fit },
];
const rows: Row[] = [
  { line: 1, speed: 1.02, fit: "Fits" },
  { line: 2, speed: 1.18, fit: "Borrowed time" },
];

describe("Table", () => {
  it("is a real table with a caption, column scope and stacked-card labels", () => {
    render(<Table caption="Sync report" columns={columns} rows={rows} rowKey={(r) => String(r.line)} />);
    expect(screen.getByRole("table", { name: "Sync report" })).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader")).toHaveLength(3);
    const firstCells = screen.getAllByRole("row")[1].querySelectorAll("td");
    expect(firstCells[1]).toHaveAttribute("data-label", "Speed");
  });

  it("cycles sort ascending, descending, none and reports aria-sort", async () => {
    function Demo() {
      const [sort, setSort] = useState<SortState>(null);
      return (
        <Table
          caption="Sync report"
          columns={columns}
          rows={rows}
          rowKey={(r) => String(r.line)}
          sort={sort}
          onSortChange={setSort}
        />
      );
    }
    render(<Demo />);
    const header = screen.getByRole("columnheader", { name: /Speed/ });
    expect(header).toHaveAttribute("aria-sort", "none");
    await userEvent.click(within(header).getByRole("button"));
    expect(header).toHaveAttribute("aria-sort", "ascending");
    await userEvent.click(within(header).getByRole("button"));
    expect(header).toHaveAttribute("aria-sort", "descending");
    await userEvent.click(within(header).getByRole("button"));
    expect(header).toHaveAttribute("aria-sort", "none");
  });

  it("explains an empty table", () => {
    render(
      <Table caption="Sync report" columns={columns} rows={[]} rowKey={() => "x"} empty="No lines yet." />,
    );
    expect(screen.getByText("No lines yet.")).toBeInTheDocument();
  });
});

describe("VideoCard", () => {
  const project = {
    id: "p1",
    name: "Product demo",
    durationSeconds: 260,
    status: "review_required" as const,
    lastEdited: new Date(Date.now() - 2 * 3_600_000).toISOString(),
    languages: ["hi", "mr", "fr", "de"],
    versionCount: 3,
  };

  it("has one link target named with its status, a next-step link and a named menu", () => {
    render(
      <VideoCard
        project={project}
        menuItems={[{ id: "rename", label: "Rename", onSelect: vi.fn() }]}
        nextStep={{ kind: "link", label: "Review script", href: "/projects/p1/script" }}
      />,
    );
    expect(screen.getByRole("link", { name: /Product demo, Review Required/ })).toHaveAttribute(
      "href",
      "/projects/p1",
    );
    expect(screen.getByRole("link", { name: "Review script" })).toHaveAttribute(
      "href",
      "/projects/p1/script",
    );
    expect(screen.getByRole("button", { name: "More actions for Product demo" })).toBeInTheDocument();
  });

  it("shows duration, three languages plus a count, versions and last edited", () => {
    render(
      <VideoCard
        project={project}
        menuItems={[]}
        nextStep={{ kind: "link", label: "Review script", href: "/projects/p1/script" }}
      />,
    );
    expect(screen.getByText("4:20")).toBeInTheDocument();
    expect(screen.getByText("Hindi")).toBeInTheDocument();
    expect(screen.getByText("+1")).toBeInTheDocument();
    expect(screen.getByText(/3 versions/)).toBeInTheDocument();
    expect(screen.getByText(/ago|Just now/, { selector: "time" })).toHaveAttribute("title");
  });
});
