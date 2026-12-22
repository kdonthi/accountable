import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { mockApi, renderWithApp } from "../test/render";
import { DeleteDialog, deleteWording } from "./DeleteDialog";

describe("delete wording (DEL-1)", () => {
  it("says what happens to an organization's records", () => {
    const w = deleteWording({ kind: "organization", name: "Acme Ltd", contacts: 4, deals: 3, open_deals: 0, open_value_cents: 0 });
    expect(w.title).toBe("Delete Acme Ltd?");
    expect(w.lines).toEqual(["It will be hidden from Organizations. Its 4 contacts and 3 deals stay, and will show it as deleted."]);
  });

  it("speaks of one open deal in the singular (DEL-7)", () => {
    const w = deleteWording({ kind: "organization", name: "Acme Ltd", contacts: 1, deals: 1, open_deals: 1, open_value_cents: 7_500_000 });
    expect(w.lines[1]).toBe("Acme Ltd has 1 open deal worth $75,000. It'll stay in your pipeline.");
  });

  it("names a deal's activities", () => {
    expect(deleteWording({ kind: "deal", name: "Website redo", activities: 6 }).lines).toEqual([
      "Its 6 activities and follow-ups will be deleted too.",
    ]);
  });
});

describe("DeleteDialog", () => {
  it("offers Mark them as Lost and Keep them open for an organization with open deals (DEL-7)", async () => {
    mockApi(() => ({
      body: { kind: "organization", name: "Northwind Traders", contacts: 4, deals: 3, open_deals: 2, open_value_cents: 6_300_000 },
    }));
    renderWithApp(<DeleteDialog kind="organization" id={1} onClose={() => {}} />);
    expect(
      await screen.findByText("Northwind Traders has 2 open deals worth $63,000. They'll stay in your pipeline."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mark them as Lost" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Keep them open" })).toBeInTheDocument();
  });

  it("refuses a contact who is on deals and lists them (DEL-3)", async () => {
    mockApi(() => ({
      body: { kind: "contact", name: "Jane Doe", activities: 2, blocking_deals: [{ id: 5, name: "Website redo" }, { id: 6, name: "Audit" }] },
    }));
    renderWithApp(<DeleteDialog kind="contact" id={1} onClose={() => {}} />);
    expect(await screen.findByRole("heading", { name: "Jane Doe can't be deleted" })).toBeInTheDocument();
    expect(screen.getByText(/main contact on 2 deals/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Website redo" })).toHaveAttribute("href", "/deals/5");
    expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
  });
});
