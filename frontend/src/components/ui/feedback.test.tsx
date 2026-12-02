import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  Avatar,
  Banner,
  EmptyState,
  ErrorState,
  JobStatusChip,
  KeyValueList,
  ProgressBar,
  RelativeTime,
  SkeletonRegion,
  SpeakerBadge,
  StatCard,
  StatusChip,
} from "./index";

describe("status", () => {
  it("chips always carry a word, never colour alone", () => {
    render(
      <>
        <StatusChip tone="success">Fits</StatusChip>
        <StatusChip tone="error">Rushed</StatusChip>
      </>,
    );
    expect(screen.getByText("Fits")).toBeInTheDocument();
    expect(screen.getByText("Rushed")).toBeInTheDocument();
  });

  it("job status chips use the agreed names", () => {
    render(<JobStatusChip status="review_required" />);
    expect(screen.getByText("Review Required")).toBeInTheDocument();
  });
});

describe("Banner", () => {
  it("announces errors assertively and everything else politely", () => {
    render(
      <>
        <Banner tone="error" title="Import failed.">
          We couldn&apos;t read that video.
        </Banner>
        <Banner tone="info">Dubbing in progress.</Banner>
      </>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Import failed.");
    expect(screen.getByRole("status")).toHaveTextContent("Dubbing in progress.");
  });
});

describe("ProgressBar", () => {
  it("is named, with a value when known", () => {
    render(<ProgressBar label="Dubbing progress" value={62} />);
    expect(screen.getByRole("progressbar", { name: "Dubbing progress" })).toHaveAttribute(
      "aria-valuenow",
      "62",
    );
  });

  it("has no value when indeterminate and clamps out-of-range values", () => {
    const { rerender } = render(<ProgressBar label="Working" />);
    expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
    rerender(<ProgressBar label="Working" value={140} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });
});

describe("states", () => {
  it("skeletons sit in a named busy region", () => {
    render(<SkeletonRegion label="Loading projects">…</SkeletonRegion>);
    expect(screen.getByRole("status", { name: "Loading projects" })).toHaveAttribute("aria-busy", "true");
  });

  it("empty state has a heading and its action", () => {
    render(
      <EmptyState title="Dub your first video" actions={<button>Choose a video</button>}>
        Add a video to get started.
      </EmptyState>,
    );
    expect(screen.getByRole("heading", { name: "Dub your first video" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Choose a video" })).toBeInTheDocument();
  });

  it("error state is an alert and keeps raw details behind a disclosure", () => {
    render(
      <ErrorState title="Can't reach the DubCrafty engine" details="ECONNREFUSED 127.0.0.1:8765">
        Your projects are safe.
      </ErrorState>,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("Details")).toBeInTheDocument();
  });
});

describe("data display", () => {
  it("speaker badge pairs colour with a number and a name", () => {
    render(<SpeakerBadge n={2} />);
    expect(screen.getByLabelText("Speaker 2")).toHaveTextContent("S2");
  });

  it("avatar shows initials but is named in full", () => {
    render(<Avatar name="Priya Nair" />);
    expect(screen.getByRole("img", { name: "Priya Nair" })).toHaveTextContent("PN");
  });

  it("key-value list is a description list", () => {
    render(<KeyValueList items={[{ label: "Size", value: "2.6 GB" }]} />);
    expect(screen.getByText("Size").tagName).toBe("DT");
  });

  it("stat card becomes a link when it leads somewhere", () => {
    render(<StatCard label="Dubbed" value={5} href="/projects?status=completed" />);
    expect(screen.getByRole("link", { name: /Dubbed/ })).toHaveAttribute(
      "href",
      "/projects?status=completed",
    );
  });

  it("relative time exposes the exact date and time", () => {
    const edited = new Date(Date.now() - 5 * 60_000);
    render(<RelativeTime date={edited} showExact />);
    const time = screen.getByText(/ago|Just now/, { selector: "time" });
    expect(time).toHaveAttribute("datetime", edited.toISOString());
    expect(time.getAttribute("title")).toBeTruthy();
  });
});
