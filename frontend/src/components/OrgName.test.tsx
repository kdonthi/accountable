import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithApp } from "../test/render";
import { OrgName } from "./OrgName";

describe("OrgName (ORG-3)", () => {
  it("strikes through a deleted organization and says so", () => {
    renderWithApp(<OrgName org={{ id: 1, name: "Northwind Traders", deleted: true }} />);
    expect(screen.getByText("Northwind Traders").tagName).toBe("S");
    expect(screen.getByText("(deleted)")).toBeInTheDocument();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("links to a live organization", () => {
    renderWithApp(<OrgName org={{ id: 7, name: "Acme Ltd", deleted: false }} />);
    expect(screen.getByRole("link", { name: "Acme Ltd" })).toHaveAttribute("href", "/organizations/7");
  });
});
