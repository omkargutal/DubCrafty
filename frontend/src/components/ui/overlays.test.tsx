import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { ConfirmDialog, Dialog, Menu, Popover, Select, ToastProvider, useToast } from "./index";

afterEach(() => vi.useRealTimers());

describe("Dialog", () => {
  it("is labelled by its title and description and has a close button", () => {
    render(
      <Dialog open onClose={() => {}} title="Rename project" description="Names show in your list.">
        <p>Body</p>
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog", { name: "Rename project" });
    expect(dialog).toHaveAttribute("open");
    expect(dialog).toHaveAccessibleDescription("Names show in your list.");
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });

  it("closes on Escape and on a backdrop click, but not on a backdrop click when destructive", () => {
    const onClose = vi.fn();
    const { rerender } = render(<Dialog open onClose={onClose} title="Rename" />);
    const dialog = screen.getByRole("dialog");
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalledTimes(2);

    rerender(<Dialog open onClose={onClose} title="Delete" destructive />);
    const destructive = screen.getByRole("alertdialog");
    fireEvent.click(destructive);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("confirm dialog focuses Cancel and names the verb and item on the danger button", async () => {
    const onConfirm = vi.fn();
    render(
      <ConfirmDialog
        open
        onClose={() => {}}
        onConfirm={onConfirm}
        title="Delete “Self intro”?"
        description="This removes 2 scripts and 3 versions. This can’t be undone."
        confirmLabel="Delete project"
      />,
    );
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Delete project" }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("keeps Tab and Shift+Tab cycling inside the dialog", async () => {
    render(
      <Dialog open onClose={() => {}} title="Rename" footer={<button>Save</button>}>
        <input aria-label="Name" />
      </Dialog>,
    );
    const close = screen.getByRole("button", { name: "Close" });
    const save = screen.getByRole("button", { name: "Save" });
    save.focus();
    await userEvent.tab();
    expect(close).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(save).toHaveFocus();
  });

  it("closes the native dialog when `open` turns false", () => {
    const { rerender } = render(<Dialog open onClose={() => {}} title="Rename" />);
    expect(document.querySelector("dialog")).toHaveAttribute("open");
    rerender(<Dialog open={false} onClose={() => {}} title="Rename" />);
    expect(document.querySelector("dialog")).not.toHaveAttribute("open");
  });
});

function ToastDemo({ error }: { error?: boolean }) {
  const { show } = useToast();
  return (
    <button
      onClick={() =>
        show({
          message: "Version 4 is ready.",
          tone: error ? "error" : "success",
          action: { label: "View result", onAction: () => {} },
        })
      }
    >
      Notify
    </button>
  );
}

describe("Toast", () => {
  it("announces success politely, leaves after 6 seconds, and waits while hovered", () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <ToastDemo />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Notify" }));
    const polite = screen.getByRole("status");
    expect(polite).toHaveTextContent("Version 4 is ready.");

    act(() => void vi.advanceTimersByTime(3000));
    fireEvent.mouseEnter(screen.getByText("Version 4 is ready.").closest("div")!.parentElement!);
    act(() => void vi.advanceTimersByTime(10_000));
    expect(screen.getByText("Version 4 is ready.")).toBeInTheDocument();

    fireEvent.mouseLeave(screen.getByText("Version 4 is ready.").closest("div")!.parentElement!);
    act(() => void vi.advanceTimersByTime(6100));
    expect(screen.queryByText("Version 4 is ready.")).not.toBeInTheDocument();
  });

  it("keeps errors until dismissed and announces them assertively", () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <ToastDemo error />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Notify" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Version 4 is ready.");
    act(() => void vi.advanceTimersByTime(60_000));
    expect(screen.getByRole("alert")).toHaveTextContent("Version 4 is ready.");
    fireEvent.click(screen.getByRole("button", { name: "Dismiss notification" }));
    expect(screen.queryByText("Version 4 is ready.")).not.toBeInTheDocument();
  });

  it("shows at most three at once", () => {
    function Many() {
      const { show } = useToast();
      return (
        <button onClick={() => [1, 2, 3, 4].forEach((n) => show({ message: `Toast ${n}` }))}>Many</button>
      );
    }
    render(
      <ToastProvider>
        <Many />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Many" }));
    expect(screen.queryByText("Toast 1")).not.toBeInTheDocument();
    expect(screen.getByText("Toast 4")).toBeInTheDocument();
  });

  it("runs the action", () => {
    const onAction = vi.fn();
    function WithAction() {
      const { show } = useToast();
      return (
        <button onClick={() => show({ message: "Done", action: { label: "View result", onAction } })}>
          Go
        </button>
      );
    }
    render(
      <ToastProvider>
        <WithAction />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    fireEvent.click(screen.getByRole("button", { name: "View result" }));
    expect(onAction).toHaveBeenCalledOnce();
  });
});

describe("Menu", () => {
  const items = [
    { id: "open", label: "Open", onSelect: vi.fn() },
    { id: "rename", label: "Rename", onSelect: vi.fn() },
    { type: "separator" as const },
    { id: "delete", label: "Delete…", danger: true, onSelect: vi.fn() },
  ];

  it("opens on click, focuses the first item and moves with arrows, wrapping", async () => {
    render(<Menu label="More actions for Product demo" items={items} />);
    await userEvent.click(screen.getByRole("button", { name: "More actions for Product demo" }));
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Open" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Open" })).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(screen.getByRole("menuitem", { name: "Delete…" })).toHaveFocus();
  });

  it("supports type-ahead, closes on Escape and returns focus to the trigger", async () => {
    render(<Menu label="Actions" items={items} />);
    const trigger = screen.getByRole("button", { name: "Actions" });
    await userEvent.click(trigger);
    await userEvent.keyboard("r");
    expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("runs the chosen action and closes", async () => {
    const onSelect = vi.fn();
    render(<Menu label="Actions" items={[{ id: "a", label: "Open", onSelect }]} />);
    await userEvent.click(screen.getByRole("button", { name: "Actions" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Open" }));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });
});

describe("Popover", () => {
  it("opens, closes on Escape and returns focus", async () => {
    render(
      <Popover label="What is Word match?" trigger="?">
        How closely a speech recogniser hears your text.
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "What is Word match?" });
    await userEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: "What is Word match?" })).toHaveTextContent(
      "speech recogniser",
    );
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});

describe("Select", () => {
  const options = [
    { value: "whisper", label: "Whisper large-v3 turbo", mono: "whisper-turbo" },
    {
      value: "medium",
      label: "Whisper medium",
      disabled: true,
      disabledReason: "Needs a 1.5 GB download first.",
    },
    { value: "small", label: "Whisper small" },
  ];

  function Demo({ onChange = () => {} }: { onChange?: (v: string) => void }) {
    const [value, setValue] = useState<string | null>("whisper");
    return (
      <Select
        label="Listening model"
        options={options}
        value={value}
        onChange={(v) => {
          setValue(v);
          onChange(v);
        }}
      />
    );
  }

  it("is a labelled combobox with a listbox", async () => {
    render(<Demo />);
    const combo = screen.getByRole("combobox", { name: "Listening model" });
    expect(combo).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(combo);
    expect(combo).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("listbox", { name: "Listening model" })).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(3);
    expect(screen.getByRole("option", { name: /Whisper large-v3 turbo/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("skips disabled options with the keyboard and selects with Enter", async () => {
    const onChange = vi.fn();
    render(<Demo onChange={onChange} />);
    const combo = screen.getByRole("combobox");
    combo.focus();
    await userEvent.keyboard("{ArrowDown}"); // opens
    await userEvent.keyboard("{ArrowDown}"); // skips "medium"
    expect(combo.getAttribute("aria-activedescendant")).toMatch(/-2$/);
    await userEvent.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith("small");
    expect(combo).toHaveTextContent("Whisper small");
    expect(combo).toHaveFocus();
  });

  it("explains an unavailable option and never selects it", async () => {
    const onChange = vi.fn();
    render(<Demo onChange={onChange} />);
    await userEvent.click(screen.getByRole("combobox"));
    expect(screen.getByText("Needs a 1.5 GB download first.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("option", { name: /Whisper medium/ }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("closes on Escape", async () => {
    render(<Demo />);
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});

describe("focus return when the opener never took focus (Safari)", () => {
  it("returns focus to the control that was pressed even though the browser never focused it", async () => {
    function Demo() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)}>Open dialog</button>
          <Dialog open={open} onClose={() => setOpen(false)} title="Rename" />
        </>
      );
    }
    render(<Demo />);
    const opener = screen.getByRole("button", { name: "Open dialog" });
    // Safari: a click presses the button but does not focus it.
    fireEvent.pointerDown(opener);
    fireEvent.click(opener);
    expect(opener).not.toHaveFocus();
    fireEvent(screen.getByRole("dialog"), new Event("cancel", { cancelable: true }));
    await act(async () => {});
    expect(opener).toHaveFocus();
  });
});
