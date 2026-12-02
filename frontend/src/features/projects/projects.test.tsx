import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMockServer } from "../../../mock-api/server.mjs";
import { ToastProvider } from "@/components/ui";
import { ProjectsView } from "./ProjectsView";
import { ProjectOverview } from "./ProjectOverview";

const push = vi.fn();
let params: Record<string, string> = {};
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  useParams: () => params,
  useSearchParams: () => new URLSearchParams(window.location.search),
  usePathname: () => "/projects",
  notFound: () => {
    throw new Error("notFound");
  },
}));

type Mock = ReturnType<typeof createMockServer>;
let mock: Mock;

async function startMock() {
  mock = createMockServer({ tickMs: 1e9 });
  await new Promise<void>((resolve) => mock.server.listen(0, "127.0.0.1", resolve));
  vi.stubEnv(
    "NEXT_PUBLIC_API_BASE_URL",
    `http://127.0.0.1:${(mock.server.address() as { port: number }).port}`,
  );
}

function renderView(ui: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 0 } } });
  return render(
    <QueryClientProvider client={client}>
      <ToastProvider>{ui}</ToastProvider>
    </QueryClientProvider>,
  );
}

beforeEach(async () => {
  push.mockClear();
  params = {};
  window.history.replaceState(null, "", "/projects");
  await startMock();
});
afterEach(async () => {
  vi.unstubAllEnvs();
  await mock.close();
});

const card = (name: string) => screen.getByRole("link", { name: new RegExp(`^${name}`) }).closest("article")!;

describe("My projects: listing", () => {
  it("shows a loading region, then every project with its overall status and next step", async () => {
    renderView(<ProjectsView />);
    expect(screen.getByRole("status", { name: "Loading projects" })).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: /Product demo/ })).toBeInTheDocument();
    expect(screen.getByText("7 projects")).toBeInTheDocument();

    expect(within(card("Product demo")).getByText("Processing")).toBeInTheDocument();
    expect(within(card("Product demo")).getByRole("link", { name: "View progress" })).toBeInTheDocument();
    expect(within(card("Product demo")).getByRole("progressbar")).toBeInTheDocument();
    expect(within(card("Self intro, English")).getByText("Review Required")).toBeInTheDocument();
    expect(
      within(card("Self intro, English")).getByRole("link", { name: "Review script" }),
    ).toBeInTheDocument();
    expect(within(card("Launch announcement")).getByText("Completed")).toBeInTheDocument();
    expect(within(card("Podcast clip 14")).getByRole("link", { name: "Continue setup" })).toBeInTheDocument();
    expect(
      within(card("Cooking tutorial")).getByRole("button", { name: "Retry import" }),
    ).toBeInTheDocument();
  });

  it("lists newest edit first and shows per-language dubbed languages", async () => {
    renderView(<ProjectsView />);
    await screen.findByRole("link", { name: /Product demo/ });
    const names = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent?.split(",")[0]);
    expect(names[0]).toMatch(/Product demo/);
    expect(within(card("Launch announcement")).getByText("Marathi")).toBeInTheDocument();
    expect(within(card("Launch announcement")).getByText("Hindi")).toBeInTheDocument();
  });

  it("filters by name and by status, and says so when nothing matches", async () => {
    const user = userEvent.setup();
    renderView(<ProjectsView />);
    await screen.findByRole("link", { name: /Product demo/ });

    await user.type(screen.getByRole("searchbox", { name: "Search projects" }), "launch");
    expect(screen.getByText("1 of 7 projects")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Product demo/ })).not.toBeInTheDocument();

    await user.clear(screen.getByRole("searchbox"));
    await user.click(screen.getByRole("radio", { name: /Failed/ }));
    expect(screen.getByRole("link", { name: /Cooking tutorial/ })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Product demo/ })).not.toBeInTheDocument();

    await user.type(screen.getByRole("searchbox"), "zzz");
    expect(screen.getByRole("heading", { name: "No projects match" })).toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: "Clear filters" }).at(-1)!);
    expect(await screen.findByRole("link", { name: /Product demo/ })).toBeInTheDocument();
    expect(screen.getByText("7 projects")).toBeInTheDocument();
  });

  it("keeps search, status and sort in the address and restores them from a link", async () => {
    const user = userEvent.setup();
    const first = renderView(<ProjectsView />);
    await screen.findByRole("link", { name: /Product demo/ });
    await user.click(screen.getByRole("radio", { name: /Failed/ }));
    expect(window.location.search).toBe("?status=failed");
    await user.type(screen.getByRole("searchbox"), "cook");
    expect(new URLSearchParams(window.location.search).get("q")).toBe("cook");
    await user.clear(screen.getByRole("searchbox"));
    await user.click(screen.getByRole("radio", { name: /All/ }));
    expect(window.location.search).toBe("");
    first.unmount();

    // A bookmarked link opens already filtered; a bad value falls back to the default.
    window.history.replaceState(null, "", "/projects?status=failed&sort=bogus");
    renderView(<ProjectsView />);
    expect(await screen.findByRole("link", { name: /Cooking tutorial/ })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Product demo/ })).not.toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Failed/ })).toBeChecked();
  });

  it("only offers status filters that have projects, with their counts", async () => {
    renderView(<ProjectsView />);
    await screen.findByRole("link", { name: /Product demo/ });
    const group = screen.getByRole("radiogroup", { name: "Status" });
    expect(within(group).getByRole("radio", { name: /All/ })).toBeChecked();
    expect(within(group).getByRole("radio", { name: /Review Required.*2/ })).toBeInTheDocument();
    expect(within(group).queryByRole("radio", { name: /Queued/ })).not.toBeInTheDocument();
  });

  it("welcomes a first-time user when there are no projects", async () => {
    mock.projects.clear();
    renderView(<ProjectsView />);
    expect(await screen.findByRole("heading", { name: "Dub your first video" })).toBeInTheDocument();
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Choose a video" })).toBeInTheDocument();
  });

  it("explains an unreachable engine and recovers when asked to try again", async () => {
    const user = userEvent.setup();
    const closed = mock;
    await closed.close();
    renderView(<ProjectsView />);
    expect(
      await screen.findByRole("heading", { name: "Can't reach the DubCrafty engine" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/projects are safe/i)).toBeInTheDocument();

    await startMock();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("link", { name: /Product demo/ })).toBeInTheDocument();
  });
});

describe("My projects: create", () => {
  const video = (name = "Team intro.mp4") => new File(["bytes"], name, { type: "video/mp4" });
  const fileInput = () => document.querySelector<HTMLInputElement>('input[type="file"]')!;

  it("adds a project from a video, naming it from the file, then shows it in the list", async () => {
    const user = userEvent.setup();
    renderView(<ProjectsView />);
    await screen.findByRole("link", { name: /Product demo/ });

    await user.click(screen.getByRole("button", { name: "New project" }));
    const dialog = screen.getByRole("dialog", { name: "New project" });
    const add = within(dialog).getByRole("button", { name: "Add video" });
    expect(add).toHaveAttribute("aria-disabled", "true");
    expect(add).toHaveAccessibleDescription("Choose a video to continue.");

    await user.upload(fileInput(), video());
    expect(within(dialog).getByText("Team intro.mp4")).toBeInTheDocument();
    expect(within(dialog).getByRole("textbox", { name: "Project name" })).toHaveValue("Team intro");

    await user.click(within(dialog).getByRole("button", { name: "Add video" }));
    expect(await screen.findByText(/Added “Team intro”/)).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: /Team intro/ })).toBeInTheDocument();
    expect(within(card("Team intro")).getByText("Queued")).toBeInTheDocument();
  });

  it("keeps a name the user typed instead of overwriting it from the file", async () => {
    const user = userEvent.setup();
    renderView(<ProjectsView />);
    await screen.findByRole("link", { name: /Product demo/ });
    await user.click(screen.getByRole("button", { name: "New project" }));
    const name = screen.getByRole("textbox", { name: "Project name" });
    await user.type(name, "Quarterly update");
    await user.upload(fileInput(), video("raw-take-7.mp4"));
    expect(name).toHaveValue("Quarterly update");
  });

  it("rejects an unsupported file right away, in plain words, and creates nothing", async () => {
    const user = userEvent.setup({ applyAccept: false });
    renderView(<ProjectsView />);
    await screen.findByRole("link", { name: /Product demo/ });
    await user.click(screen.getByRole("button", { name: "New project" }));
    await user.upload(fileInput(), new File(["x"], "notes.txt", { type: "text/plain" }));
    expect(
      await within(screen.getByRole("dialog")).findByText(
        "That file type isn't supported. Use MP4, MOV, MKV or WebM.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add video" })).toHaveAttribute("aria-disabled", "true");
    expect(mock.projects.size).toBe(7);
  });

  it("cancels cleanly", async () => {
    const user = userEvent.setup();
    renderView(<ProjectsView />);
    await screen.findByRole("link", { name: /Product demo/ });
    await user.click(screen.getByRole("button", { name: "New project" }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancel" }));
    expect(document.querySelector("dialog")).not.toHaveAttribute("open");
    expect(mock.projects.size).toBe(7);
  });
});

describe("My projects: rename, delete, retry", () => {
  const openMenu = async (user: ReturnType<typeof userEvent.setup>, name: string) =>
    user.click(screen.getByRole("button", { name: `More actions for ${name}` }));

  it("renames a project and tells you", async () => {
    const user = userEvent.setup();
    renderView(<ProjectsView />);
    await screen.findByRole("link", { name: /Self intro/ });
    await openMenu(user, "Self intro, English");
    await user.click(screen.getByRole("menuitem", { name: "Rename" }));

    const dialog = screen.getByRole("dialog", { name: "Rename project" });
    const field = within(dialog).getByRole("textbox", { name: "Project name" });
    expect(field).toHaveValue("Self intro, English");
    expect(field).toHaveFocus();
    expect(within(dialog).getByRole("button", { name: "Save" })).toHaveAttribute("aria-disabled", "true"); // unchanged
    await user.clear(field);
    await user.type(field, "Welcome video");
    await user.click(within(dialog).getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Renamed to “Welcome video”.")).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: /Welcome video/ })).toBeInTheDocument();
  });

  it("will not save an empty or over-long name", async () => {
    const user = userEvent.setup();
    renderView(<ProjectsView />);
    await screen.findByRole("link", { name: /Self intro/ });
    await openMenu(user, "Self intro, English");
    await user.click(screen.getByRole("menuitem", { name: "Rename" }));
    const dialog = screen.getByRole("dialog", { name: "Rename project" });
    const field = within(dialog).getByRole("textbox");
    await user.clear(field);
    expect(within(dialog).getByRole("button", { name: "Save" })).toHaveAttribute("aria-disabled", "true");
    await user.type(field, "x".repeat(81));
    expect(within(dialog).getAllByText("Enter a name up to 80 characters.").length).toBeGreaterThan(0);
  });

  it("asks before deleting, naming what is lost, then deletes", async () => {
    const user = userEvent.setup();
    renderView(<ProjectsView />);
    await screen.findByRole("link", { name: /Launch announcement/ });
    await openMenu(user, "Launch announcement");
    await user.click(screen.getByRole("menuitem", { name: "Delete…" }));

    const dialog = screen.getByRole("alertdialog", { name: "Delete “Launch announcement”?" });
    expect(dialog).toHaveTextContent("its script and 3 versions");
    expect(within(dialog).getByRole("button", { name: "Cancel" })).toHaveFocus();
    await user.click(within(dialog).getByRole("button", { name: "Delete project" }));
    expect(await screen.findByText("Deleted “Launch announcement”.")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole("link", { name: /Launch announcement/ })).not.toBeInTheDocument(),
    );
    expect(screen.getByText("6 projects")).toBeInTheDocument();
  });

  it("does not offer rename or delete while a job is running for the project", async () => {
    const user = userEvent.setup();
    renderView(<ProjectsView />);
    await screen.findByRole("link", { name: /Product demo/ });
    await openMenu(user, "Product demo");
    expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("menuitem", { name: "Delete…" })).toHaveAttribute("aria-disabled", "true");
  });

  it("explains a conflict from the engine in plain words", async () => {
    const user = userEvent.setup();
    renderView(<ProjectsView />);
    await screen.findByRole("link", { name: /Self intro/ });
    await openMenu(user, "Self intro, English");
    await user.click(screen.getByRole("menuitem", { name: "Delete…" }));
    // A job starts between opening the dialog and confirming it.
    const id = [...mock.projects.values()].find((p: { name: string }) => p.name === "Self intro, English").id;
    const api = `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/projects/${id}`;
    await fetch(api, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ consent: true }), // starting a script needs voice permission
    });
    await fetch(`${api}/transcribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Delete project" }));
    expect(await screen.findByText(/a job is still running for this project/i)).toBeInTheDocument();
  });

  it("retries a failed import from the card", async () => {
    const user = userEvent.setup();
    renderView(<ProjectsView />);
    await screen.findByRole("link", { name: /Cooking tutorial/ });
    await user.click(within(card("Cooking tutorial")).getByRole("button", { name: "Retry import" }));
    expect(await screen.findByText("Trying the import again.")).toBeInTheDocument();
    await waitFor(() => expect(within(card("Cooking tutorial")).getByText("Queued")).toBeInTheDocument());
  });
});

describe("Opening a project", () => {
  it("shows a completed project's details and its versions grouped per language", async () => {
    const id = [...mock.projects.values()].find((p: { name: string }) => p.name === "Launch announcement").id;
    params = { id };
    renderView(<ProjectOverview />);
    expect(await screen.findByRole("heading", { level: 1, name: "Launch announcement" })).toBeInTheDocument();
    expect(screen.getByText("Completed")).toBeInTheDocument();

    const hindi = screen.getByRole("region", { name: "Hindi" });
    expect(
      within(hindi)
        .getAllByRole("listitem")
        .map((li) => li.textContent),
    ).toEqual([expect.stringContaining("Hindi v2"), expect.stringContaining("Hindi v1")]);
    expect(
      within(screen.getByRole("region", { name: "Marathi" })).getByText(/Marathi v1/),
    ).toBeInTheDocument();
    expect(screen.getByText("Source language").nextElementSibling).toHaveTextContent("English");
    expect(screen.getByRole("link", { name: "View result" })).toHaveAttribute(
      "href",
      `/projects/${id}/result`,
    );
  });

  it("shows the running job with only the stages that apply", async () => {
    const demo = [...mock.projects.values()].find((p: { name: string }) => p.name === "Product demo");
    demo.models.lipsync = "none"; // lip sync off for this project
    mock.jobs.forEach((j: { project: string; kind: string; stages: string[] }) => {
      if (j.project === demo.id && j.kind === "render")
        j.stages = j.stages.filter((s: string) => s !== "lip_synchronization");
    });
    params = { id: demo.id };
    renderView(<ProjectOverview />);
    const stages = await screen.findByRole("list", { name: "Job stages" });
    const labels = within(stages)
      .getAllByRole("listitem")
      .map((li) => li.textContent);
    expect(labels).toContain("Audio Synchronization");
    expect(labels).not.toContain("Lip Synchronization");
    expect(labels.at(-1)).toMatch(/Completed/);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "62");
  });

  it("says plainly when a project does not exist", async () => {
    params = { id: "ffffffffffff" };
    renderView(<ProjectOverview />);
    expect(await screen.findByRole("heading", { name: "That project isn't available" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to My projects" })).toHaveAttribute("href", "/projects");
  });
});
