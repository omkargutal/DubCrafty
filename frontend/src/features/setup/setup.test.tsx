import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMockServer } from "../../../mock-api/server.mjs";
import { ToastProvider } from "@/components/ui";
import { SetupView } from "./SetupView";

let params: Record<string, string> = {};
vi.mock("next/navigation", () => ({
  useParams: () => params,
  usePathname: () => "/projects",
}));

type Mock = ReturnType<typeof createMockServer>;
let mock: Mock;

beforeEach(async () => {
  mock = createMockServer({ tickMs: 1e9 });
  await new Promise<void>((resolve) => mock.server.listen(0, "127.0.0.1", resolve));
  vi.stubEnv(
    "NEXT_PUBLIC_API_BASE_URL",
    `http://127.0.0.1:${(mock.server.address() as { port: number }).port}`,
  );
});
afterEach(async () => {
  vi.unstubAllEnvs();
  await mock.close();
});

const find = (name: string) => [...mock.projects.values()].find((p: { name: string }) => p.name === name);

async function open(name: string) {
  params = { id: find(name).id, step: "setup" };
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 0 } } });
  render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <SetupView />
      </ToastProvider>
    </QueryClientProvider>,
  );
  await screen.findByRole("heading", { name: "Languages" });
}

const continueButton = () => screen.getByRole("button", { name: "Continue to script" });

describe("Setup: choices and autosave", () => {
  it("shows the sections in order with what the project already has", async () => {
    await open("Podcast clip 14");
    const headings = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual(["Languages", "Voice", "How it will be dubbed"]);
    expect(screen.getByRole("heading", { level: 1, name: "Podcast clip 14" })).toBeInTheDocument();
    expect(screen.getByText("Hindi", { selector: "li" })).toBeInTheDocument();
    // Timing options are tucked away and the recommended mode is the default.
    expect(screen.getByText(/Timing options · Preserve Original Timing/)).toBeInTheDocument();
  });

  it("explains why Continue is off, and turns on once voice permission is given and saves it", async () => {
    const user = userEvent.setup();
    await open("Podcast clip 14");
    expect(continueButton()).toHaveAttribute("aria-disabled", "true");
    expect(continueButton()).toHaveAccessibleDescription("Confirm voice permission to continue");
    await user.click(screen.getByRole("checkbox", { name: "I have permission to clone this voice" }));
    await waitFor(() => expect(continueButton()).not.toHaveAttribute("aria-disabled", "true"));
    await screen.findByText("Saved");
    expect(find("Podcast clip 14").consent).toBe(true);
  });

  it("adds and removes target languages, and needs at least one", async () => {
    const user = userEvent.setup();
    await open("Podcast clip 14");
    await user.click(screen.getByRole("button", { name: "Remove Hindi" }));
    expect(await screen.findByText("No languages yet. Add at least one.")).toBeInTheDocument();
    expect(continueButton()).toHaveAccessibleDescription("Add at least one target language");
    await waitFor(() => expect(find("Podcast clip 14").target_langs).toEqual([]));

    await user.click(screen.getByRole("combobox", { name: "Add a language" }));
    await user.click(screen.getByRole("option", { name: "Hindi" }));
    expect(await screen.findByText("Hindi", { selector: "li" })).toBeInTheDocument();
    await waitFor(() => expect(find("Podcast clip 14").target_langs).toEqual(["hi"]));
  });

  it("does not offer a language the chosen voice can't speak, and says why", async () => {
    const user = userEvent.setup();
    await open("Podcast clip 14");
    await user.click(screen.getByRole("combobox", { name: "Add a language" }));
    const japanese = screen.getByRole("option", { name: /Japanese/ });
    expect(japanese).toHaveAttribute("aria-disabled", "true");
    expect(japanese).toHaveTextContent("Chatterbox Multilingual can't speak Japanese.");
  });

  it("turning voice cloning off hides the permission block and its blocker", async () => {
    const user = userEvent.setup();
    await open("Podcast clip 14");
    await user.click(screen.getByRole("switch", { name: /Use the speaker's own voice/ }));
    expect(screen.queryByRole("checkbox", { name: /permission to clone/ })).not.toBeInTheDocument();
    await waitFor(() => expect(continueButton()).not.toHaveAttribute("aria-disabled", "true"));
    expect(find("Podcast clip 14").options.clone).toBe(false);
  });

  it("saves the timing choice", async () => {
    const user = userEvent.setup();
    await open("Podcast clip 14");
    await user.click(screen.getByText(/Timing options/));
    await user.click(screen.getByRole("radio", { name: /Natural Speech/ }));
    await waitFor(() => expect(find("Podcast clip 14").options.timing_mode).toBe("natural_speech"));
    expect(screen.getByText(/Timing options · Natural Speech/)).toBeInTheDocument();
    expect(screen.getByText(/Speech is never cut off/)).toBeInTheDocument();
  });
});

describe("Setup: models", () => {
  it("lists five stages with plain names, and shows licence and size on request", async () => {
    const user = userEvent.setup();
    await open("Podcast clip 14");
    for (const title of ["Listen", "Translate", "Voice", "Original audio", "Lip sync"])
      expect(screen.getByRole("button", { name: `Change ${title} model` })).toBeInTheDocument();
    expect(screen.queryByText(/Licence: MIT/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show details" }));
    expect(screen.getAllByText(/Licence: MIT/).length).toBeGreaterThan(0);
    expect(screen.getByText("Not for commercial use")).toBeInTheDocument(); // Wav2Lip
  });

  it("changing a model saves it, and a model that must download is counted in the footer", async () => {
    const user = userEvent.setup();
    await open("Podcast clip 14");
    await user.click(screen.getByRole("button", { name: "Change Listen model" }));
    const dialog = await screen.findByRole("dialog", { name: /listen model/i });
    await user.click(within(dialog).getByRole("radio", { name: /Whisper small/ }));
    await waitFor(() => expect(find("Podcast clip 14").models.asr).toBe("whisper-small"));
    expect(await screen.findByText(/1 model downloads first \(0\.5 GB\)/)).toBeInTheDocument();
  });

  it("disables a model that can't handle the chosen languages and gives the reason", async () => {
    const user = userEvent.setup();
    await open("Self intro, English"); // targets Hindi and Marathi
    await user.click(screen.getByRole("button", { name: "Change Voice model" }));
    const dialog = await screen.findByRole("dialog", { name: /voice model/i });
    const chatterbox = within(dialog).getByRole("radio", { name: /Chatterbox/ });
    expect(chatterbox).toBeDisabled();
    expect(within(dialog).getByText("Can't handle Marathi.")).toBeInTheDocument();
  });
});

describe("Setup: voice samples", () => {
  it("adds and removes a voice sample for Speaker 1 before any script exists", async () => {
    const user = userEvent.setup();
    await open("Podcast clip 14");
    // The mock project has speakers S1 and S2 already; both get a row.
    expect(screen.getAllByRole("button", { name: /Add voice sample/ }).length).toBe(2);

    // jsdom's FormData can't travel through Node's fetch, so this one request is answered here; the real upload
    // (multipart through the browser) is covered by the browser test.
    const real = globalThis.fetch;
    let sent: FormData | undefined;
    const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      if (String(input).endsWith("/speakers/S1/reference") && init?.method === "POST") {
        sent = init.body as FormData;
        const project = await (await real(String(input).replace("/speakers/S1/reference", ""))).json();
        project.speakers.S1.ref = "refs/S1.wav";
        return new Response(JSON.stringify(project), { headers: { "Content-Type": "application/json" } });
      }
      return real(input, init);
    });
    await user.upload(
      screen.getByTestId("reference-S1"),
      new File(["fake audio"], "me.wav", { type: "audio/wav" }),
    );
    expect(await screen.findByText("Voice sample added")).toBeInTheDocument();
    expect((sent!.get("file") as File).name).toBe("me.wav");
    spy.mockRestore();

    await user.click(screen.getByRole("button", { name: "Remove voice sample for Speaker 1" }));
    await waitFor(() => expect(screen.queryByText("Voice sample added")).not.toBeInTheDocument());
  });

  it("adds another speaker row", async () => {
    const user = userEvent.setup();
    await open("Podcast clip 14");
    await user.click(screen.getByRole("button", { name: "Add speaker" }));
    expect(screen.getByText("Speaker 3")).toBeInTheDocument();
  });
});

describe("Setup: continuing and starting again", () => {
  it("starts the script job, locks the choices and shows progress", async () => {
    const user = userEvent.setup();
    await open("Podcast clip 14");
    await user.click(screen.getByRole("checkbox", { name: "I have permission to clone this voice" }));
    await screen.findByText("Saved");
    await user.click(continueButton());
    expect(await screen.findByText("Preparing your script.")).toBeInTheDocument();
    expect([...mock.jobs.values()].some((j: { kind: string }) => j.kind === "transcribe")).toBe(true);
    expect(screen.getByRole("checkbox", { name: /permission to clone/ })).toBeDisabled();
  });

  it("offers Go to script once a script exists, and Start again lists what is lost and kept", async () => {
    const user = userEvent.setup();
    await open("Launch announcement");
    expect(screen.getByRole("link", { name: "Go to script" })).toHaveAttribute(
      "href",
      expect.stringMatching(/\/script$/),
    );
    await user.click(screen.getByRole("button", { name: "Start script again" }));
    const dialog = await screen.findByRole("alertdialog", { name: "Start the script again?" });
    expect(within(dialog).getByText(/All 4 lines/)).toBeInTheDocument();
    expect(within(dialog).getByText(/3 versions/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Remove the script" }));
    await waitFor(() => expect(find("Launch announcement").segments).toEqual([]));
    expect(find("Launch announcement").renders.length).toBe(3);
    expect(await screen.findByRole("button", { name: "Continue to script" })).toBeInTheDocument();
  });

  it("has no Start again for a project without a script", async () => {
    await open("Podcast clip 14");
    expect(screen.queryByRole("button", { name: "Start script again" })).not.toBeInTheDocument();
  });

  it("locks the choices while the project is busy", async () => {
    await open("Product demo"); // a version is rendering
    expect(await screen.findByText("Preparing your script.")).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: /Use the speaker's own voice/ })).toBeDisabled();
  });
});

describe("Setup: the project frame", () => {
  it("shows Script and Result as locked until they exist", async () => {
    await open("Podcast clip 14");
    const steps = screen.getAllByRole("navigation", { name: "Project steps" })[0];
    expect(within(steps).getByRole("link", { name: "Setup" })).toHaveAttribute("aria-current", "step");
    expect(within(steps).getByText("(Create a script first)")).toBeInTheDocument();
  });

  it("says so when the project does not exist", async () => {
    params = { id: "ffffffffffff", step: "setup" };
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <SetupView />
        </ToastProvider>
      </QueryClientProvider>,
    );
    expect(await screen.findByText("That project isn't available")).toBeInTheDocument();
  });
});
