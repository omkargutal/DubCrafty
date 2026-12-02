import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import {
  Button,
  ButtonLink,
  Checkbox,
  IconButton,
  NumberField,
  SegmentedControl,
  Slider,
  Switch,
  TextField,
  Textarea,
} from "./index";

describe("Button", () => {
  it("runs its action", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("stays focusable but inert when disabled, and explains why to assistive tech", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled disabledReason="Select at least one line to dub." onClick={onClick}>
        Dub and lip sync
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Dub and lip sync" });
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toBeDisabled();
    expect(button).toHaveAccessibleDescription("Select at least one line to dub.");
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    button.focus();
    expect(button).toHaveFocus();
  });

  it("is busy and ignores clicks while loading, keeping its label", async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Dubbing
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Dubbing" });
    expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("renders navigation as a link, not a button", () => {
    render(<ButtonLink href="/projects">Open</ButtonLink>);
    expect(screen.getByRole("link", { name: "Open" })).toHaveAttribute("href", "/projects");
  });
});

describe("IconButton", () => {
  it("is named by its label and shows it as a tooltip on focus", async () => {
    render(<IconButton label="Download" icon={<span>↓</span>} />);
    const button = screen.getByRole("button", { name: "Download" });
    await userEvent.tab();
    expect(button).toHaveFocus();
    expect(screen.getByRole("tooltip")).toHaveTextContent("Download");
  });
});

describe("Field wiring", () => {
  it("connects label, help and error to the control", () => {
    render(
      <TextField
        label="Project name"
        help="Shown in your list."
        error="Enter a name up to 80 characters."
        required
      />,
    );
    const input = screen.getByLabelText(/Project name/);
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-required", "true");
    expect(input).toHaveAccessibleDescription("Enter a name up to 80 characters. Shown in your list.");
  });

  it("number field shows its unit and textarea grows from rows", () => {
    render(
      <>
        <NumberField label="Upload limit" unit="GB" defaultValue={2} />
        <Textarea label="Translation" rows={4} />
      </>,
    );
    expect(screen.getByLabelText("Upload limit")).toHaveAttribute("type", "number");
    expect(screen.getByText("GB")).toBeInTheDocument();
    expect(screen.getByLabelText("Translation")).toHaveAttribute("rows", "4");
  });
});

describe("Switch, Checkbox, Slider", () => {
  it("switch states the result and toggles with the keyboard", async () => {
    function Demo() {
      const [on, setOn] = useState(false);
      return <Switch label="Use the speaker's own voice" checked={on} onCheckedChange={setOn} />;
    }
    render(<Demo />);
    const toggle = screen.getByRole("switch", { name: "Use the speaker's own voice" });
    expect(toggle).toHaveAttribute("aria-checked", "false");
    toggle.focus();
    await userEvent.keyboard(" ");
    expect(toggle).toHaveAttribute("aria-checked", "true");
  });

  it("checkbox supports the indeterminate state", () => {
    render(<Checkbox label="Select all" indeterminate onChange={() => {}} />);
    expect((screen.getByRole("checkbox", { name: "Select all" }) as HTMLInputElement).indeterminate).toBe(
      true,
    );
  });

  it("slider reports a readable value", () => {
    render(
      <Slider
        label="Maximum speed-up"
        value={1.25}
        min={1}
        max={1.5}
        step={0.05}
        onChange={() => {}}
        format={(v) => `${v.toFixed(2)}×`}
      />,
    );
    expect(screen.getByRole("slider", { name: "Maximum speed-up" })).toHaveAttribute(
      "aria-valuetext",
      "1.25×",
    );
  });
});

describe("SegmentedControl", () => {
  it("is a radio group that moves with the arrow keys", async () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        label="Compare"
        value="dubbed"
        onChange={onChange}
        options={[
          { value: "original", label: "Original" },
          { value: "dubbed", label: "Dubbed" },
        ]}
      />,
    );
    expect(screen.getByRole("radiogroup", { name: "Compare" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Dubbed" })).toBeChecked();
    screen.getByRole("radio", { name: "Dubbed" }).focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(onChange).toHaveBeenCalledWith("original");
  });
});
