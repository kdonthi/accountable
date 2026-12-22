import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Contact } from "../lib/types";
import { mockApi, renderWithApp } from "../test/render";
import { ContactForm, moveQuestion } from "./ContactForm";

const jane: Contact = {
  id: 10,
  first_name: "Jane",
  last_name: "Doe",
  name: "Jane Doe",
  email: "",
  phone: "",
  job_title: "",
  status: "lead",
  organization: { id: 1, name: "Acme Ltd", deleted: false },
};
const orgs = { items: [{ id: 1, name: "Acme Ltd" }, { id: 2, name: "Globex" }], total: 2, page: 1, page_size: 1000 };

describe("moving a contact's open deals (CON-3)", () => {
  it("asks once, naming every deal", () => {
    const q = moveQuestion("Jane Doe", {
      deals: [{ id: 1, name: "Website redo" }, { id: 2, name: "Training" }],
      oldName: "Acme Ltd",
      newName: "Globex",
    });
    expect(q.text).toBe("Jane Doe is the main contact on 2 open deals with Acme Ltd: Website redo and Training. Move them to Globex too?");
    expect(q.move).toBe("Move both deals");
    expect(q.keep).toBe("Keep them with Acme Ltd");
    expect(moveQuestion("Jane", { deals: [1, 2, 3].map((id) => ({ id, name: `D${id}` })), oldName: "A", newName: "B" }).move).toBe(
      "Move all 3 deals",
    );
  });

  it("shows the question when the organization changes and there are open deals, then sends the choice", async () => {
    const calls = mockApi((method, url) => {
      if (url.includes("/open-deals-with/")) return { body: [{ id: 5, name: "Website redo" }, { id: 6, name: "Training" }] };
      if (method === "PATCH") return { body: { ...jane, organization: { id: 2, name: "Globex", deleted: false }, deals: [], timeline: [] } };
      return { body: orgs };
    });
    renderWithApp(<ContactForm existing={jane} onClose={() => {}} />);
    await screen.findByRole("option", { name: "Globex" });
    fireEvent.change(screen.getByLabelText("Organization"), { target: { value: "2" } });
    fireEvent.click(screen.getByRole("button", { name: "Save contact" }));
    expect(await screen.findByText(/Move them to Globex too\?/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Move both deals" }));
    await waitFor(() => expect(calls.find((c) => c.method === "PATCH")?.body).toMatchObject({ organization_id: 2, move_open_deals: true }));
  });

  it("saves without asking when there are no open deals", async () => {
    const calls = mockApi((method, url) => {
      if (url.includes("/open-deals-with/")) return { body: [] };
      if (method === "PATCH") return { body: { ...jane, deals: [], timeline: [] } };
      return { body: orgs };
    });
    renderWithApp(<ContactForm existing={jane} onClose={() => {}} />);
    await screen.findByRole("option", { name: "Globex" });
    fireEvent.change(screen.getByLabelText("Organization"), { target: { value: "2" } });
    fireEvent.click(screen.getByRole("button", { name: "Save contact" }));
    await waitFor(() => expect(calls.find((c) => c.method === "PATCH")?.body).not.toHaveProperty("move_open_deals"));
    expect(screen.queryByText(/Move them/)).toBeNull();
  });
});

describe("when the open-deals check fails", () => {
  it("says so and saves nothing", async () => {
    const calls = mockApi((_method, url) => {
      if (url.includes("/open-deals-with/")) return { status: 500, body: { message: "boom" } };
      return { body: orgs };
    });
    renderWithApp(<ContactForm existing={jane} onClose={() => {}} />);
    await screen.findByRole("option", { name: "Globex" });
    fireEvent.change(screen.getByLabelText("Organization"), { target: { value: "2" } });
    fireEvent.click(screen.getByRole("button", { name: "Save contact" }));
    expect(await screen.findByText(/Couldn't check this contact's open deals/)).toBeInTheDocument();
    expect(calls.some((c) => c.method === "PATCH")).toBe(false);
  });

  it("shows a refusal that belongs to no field", async () => {
    mockApi((method, url) => {
      if (url.includes("/open-deals-with/")) return { body: [] };
      if (method === "PATCH")
        return { status: 422, body: { message: "Some fields need attention.", errors: { move_open_deals: "Choose whether their open deals move." } } };
      return { body: orgs };
    });
    renderWithApp(<ContactForm existing={jane} onClose={() => {}} />);
    await screen.findByRole("option", { name: "Globex" });
    fireEvent.change(screen.getByLabelText("Organization"), { target: { value: "2" } });
    fireEvent.click(screen.getByRole("button", { name: "Save contact" }));
    expect(await screen.findByText("Choose whether their open deals move.")).toBeInTheDocument();
  });
});
