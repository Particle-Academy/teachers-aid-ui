// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { PlanReview } from "../src/components/PlanReview";
import { contrasts, THEMES, tooFaint } from "./contrast-of";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];
function mount(el: ReactElement): HTMLElement {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  roots.push(root);
  act(() => root.render(el));
  return host;
}
afterEach(() => {
  act(() => roots.splice(0).forEach((r) => r.unmount()));
  document.body.innerHTML = "";
});

const LOOKS = [false, true].flatMap((dark) => [false, true].map((hover) => ({ dark, hover })));

describe("the plan review panel", () => {
  const open = () => {
    const host = mount(
      <PlanReview
        plan={{
          operations: [{ action: "create", entity: "quiz", description: "Radio check", ref: "q1", attributes: { passing_score: 0, notes: { a: 1 } } }],
          summary: { create: 1 },
          count: 1,
        } as never}
        onApply={() => {}}
        onDiscard={() => {}}
        busy={false}
        draftNote={undefined}
      />,
    );
    act(() => (host.querySelector("ol button") as HTMLElement).click());
    return host;
  };

  for (const [name, theme] of Object.entries(THEMES)) {
    it.each(LOOKS)(`keeps every text at 4.5:1 with ${name} (dark: $dark, hover: $hover)`, (look) => {
      const host = open();
      // Heading, summary, note, both buttons, badge, description, fields, details.
      expect(contrasts(host, look).length).toBeGreaterThan(10);
      // The Apply button's own label and fill are react-fancy's, for the colour the host picks.
      expect(tooFaint(host, { ...look, theme }).filter((t) => !t.startsWith("Apply"))).toEqual([]);
    });
  }
});
