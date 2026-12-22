import { createColumnHelper } from "@tanstack/react-table";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithApp } from "../test/render";
import { DataTable, type TableState } from "./DataTable";

interface Row {
  id: number;
  name: string;
}
const col = createColumnHelper<Row>();
const columns = [col.accessor("name", { header: "Name" })];
const state: TableState = { q: "", sort: "name", order: "asc", page: 1, pageSize: 10 };

function setup(change = vi.fn(), total = 25) {
  renderWithApp(
    <DataTable<Row>
      label="Things"
      columns={columns}
      rows={[{ id: 1, name: "Alpha" }]}
      total={total}
      state={state}
      onChange={change}
      loading={false}
      error={null}
      retry={() => {}}
      searchPlaceholder="Search things"
      rowId={(r) => r.id}
      empty={<p>Empty</p>}
    />,
  );
  return change;
}

describe("DataTable (TBL-1 to TBL-3)", () => {
  it("searches as you type", async () => {
    vi.useFakeTimers();
    const change = setup();
    fireEvent.change(screen.getByRole("searchbox", { name: "Search things" }), { target: { value: "alp" } });
    vi.advanceTimersByTime(300);
    expect(change).toHaveBeenCalledWith({ q: "alp", page: 1 });
    vi.useRealTimers();
  });

  it("sorts by a heading, and reverses on a second click", () => {
    const change = setup();
    const heading = screen.getByRole("columnheader", { name: /Name/ });
    expect(heading).toHaveAttribute("aria-sort", "ascending");
    fireEvent.click(screen.getByRole("button", { name: /Name/ }));
    expect(change).toHaveBeenCalledWith({ order: "desc", page: 1 });
  });

  it("pages", () => {
    const change = setup();
    expect(screen.getByText("1–10 of 25")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(change).toHaveBeenCalledWith({ page: 2 });
  });
});

describe("DataTable after a delete empties the last page (TBL-3)", () => {
  it("goes back to the last page that has rows", () => {
    const change = vi.fn();
    renderWithApp(
      <DataTable<Row>
        label="Things"
        columns={columns}
        rows={[]}
        total={10}
        state={{ ...state, page: 2 }}
        onChange={change}
        loading={false}
        error={null}
        retry={() => {}}
        searchPlaceholder="Search things"
        rowId={(r) => r.id}
        empty={<p>Empty</p>}
      />,
    );
    expect(change).toHaveBeenCalledWith({ page: 1 });
  });
});
