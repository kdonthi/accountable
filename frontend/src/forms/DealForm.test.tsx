import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { mockApi, renderWithApp } from "../test/render";
import { DealForm } from "./DealForm";

const orgs = { items: [{ id: 1, name: "Acme Ltd" }, { id: 2, name: "Globex" }], total: 2, page: 1, page_size: 1000 };
const contacts = {
  items: [{ id: 10, name: "Jane Doe", organization: { id: 1, name: "Acme Ltd", deleted: false } }],
  total: 1,
  page: 1,
  page_size: 1000,
};

describe("DealForm", () => {
  it("fills the organization from the contact, which can then be changed (DEAL-4)", async () => {
    mockApi((_m, url) => (url.startsWith("/api/organizations") ? { body: orgs } : url.startsWith("/api/contacts") ? { body: contacts } : undefined));
    renderWithApp(<DealForm onClose={() => {}} />);
    await screen.findByRole("option", { name: "Jane Doe (Acme Ltd)" });
    await screen.findByRole("option", { name: "Globex" });
    fireEvent.change(screen.getByLabelText("Main contact"), { target: { value: "10" } });
    expect(screen.getByLabelText("Organization")).toHaveValue("1");
    fireEvent.change(screen.getByLabelText("Organization"), { target: { value: "2" } });
    expect(screen.getByLabelText("Organization")).toHaveValue("2");
  });

  it("shows the API's field errors under the fields (DATA-5)", async () => {
    mockApi((method, url) => {
      if (method === "POST")
        return { status: 422, body: { message: "Some fields need attention.", errors: { name: "Name is required.", close_date: "Close date is required." } } };
      return url.startsWith("/api/organizations") ? { body: orgs } : { body: contacts };
    });
    renderWithApp(<DealForm onClose={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Add deal" }));
    expect(await screen.findByText("Name is required.")).toBeInTheDocument();
    expect(screen.getByText("Close date is required.")).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
  });

  it("checks the value is a number before sending", async () => {
    const calls = mockApi((_m, url) => (url.startsWith("/api/organizations") ? { body: orgs } : { body: contacts }));
    renderWithApp(<DealForm onClose={() => {}} />);
    fireEvent.change(screen.getByLabelText("Value (US$)"), { target: { value: "lots" } });
    fireEvent.click(screen.getByRole("button", { name: "Add deal" }));
    expect(await screen.findByText("Value must be a number.")).toBeInTheDocument();
    await waitFor(() => expect(calls.some((c) => c.method === "POST")).toBe(false));
  });
});
