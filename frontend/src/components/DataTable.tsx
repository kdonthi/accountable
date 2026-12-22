import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { ErrorState, Loading } from "./States";

export interface TableState {
  q: string;
  sort: string;
  order: "asc" | "desc";
  page: number;
  pageSize: number;
}

const PAGE_SIZES = [10, 25, 50];

function readState(params: URLSearchParams, defaultSort: string, defaultOrder: "asc" | "desc"): TableState {
  return {
    q: params.get("q") ?? "",
    sort: params.get("sort") ?? defaultSort,
    order: (params.get("order") as "asc" | "desc") ?? defaultOrder,
    page: Number(params.get("page") ?? 1) || 1,
    pageSize: Number(params.get("size") ?? 25) || 25,
  };
}

/** Search, sort and page held in the address bar, so they survive a refresh. */
export function useTableState(defaultSort: string, defaultOrder: "asc" | "desc" = "asc") {
  const [params, setParams] = useSearchParams();
  // A delayed search keeps the update function from an older render, so read the address from a ref.
  const latestParams = useRef(params);
  latestParams.current = params;
  const state = readState(params, defaultSort, defaultOrder);
  // Each change is applied to the latest address, so a delayed search can't undo a sort made meanwhile.
  const update = (change: Partial<TableState>, extra: Record<string, string | null> = {}) => {
    const latest = latestParams.current;
    const next = { ...readState(latest, defaultSort, defaultOrder), ...change };
    const out = new URLSearchParams(latest);
    const set = (key: string, value: string, fallback: string) =>
      value === fallback ? out.delete(key) : out.set(key, value);
    set("q", next.q, "");
    set("sort", next.sort, defaultSort);
    set("order", next.order, defaultOrder);
    set("page", String(next.page), "1");
    set("size", String(next.pageSize), "25");
    for (const [key, value] of Object.entries(extra)) {
      if (value === null || value === "") out.delete(key);
      else out.set(key, value);
    }
    latestParams.current = out;
    setParams(out, { replace: true });
  };
  return { state, update, params };
}

interface Props<T> {
  label: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- TanStack column helpers need it
  columns: ColumnDef<T, any>[];
  rows: T[] | undefined;
  total: number;
  state: TableState;
  onChange: (change: Partial<TableState>) => void;
  loading: boolean;
  error: unknown;
  retry: () => void;
  searchPlaceholder: string;
  toolbar?: ReactNode;
  empty: ReactNode;
  onRowClick?: (row: T) => void;
  rowId: (row: T) => number;
}

/** A table with a search box, sortable headings and paging, all done by the server (TBL-1 to TBL-3). */
export function DataTable<T>(props: Props<T>) {
  const { columns, rows, total, state, onChange } = props;
  const [search, setSearch] = useState(state.q);

  useEffect(() => setSearch(state.q), [state.q]);
  useEffect(() => {
    if (search === state.q) return;
    const timer = setTimeout(() => onChange({ q: search, page: 1 }), 250);
    return () => clearTimeout(timer);
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  // A delete can empty the last page: go back to the last page that still has rows.
  useEffect(() => {
    if (!props.loading && rows && rows.length === 0 && state.page > 1) {
      onChange({ page: Math.max(1, Math.ceil(total / state.pageSize)) });
    }
  }, [rows, total, state.page]); // eslint-disable-line react-hooks/exhaustive-deps

  const sorting: SortingState = [{ id: state.sort, desc: state.order === "desc" }];
  const table = useReactTable({
    data: rows ?? [],
    columns,
    state: { sorting },
    manualSorting: true,
    manualPagination: true,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => String(props.rowId(row)),
  });

  const pages = Math.max(1, Math.ceil(total / state.pageSize));
  const first = total === 0 ? 0 : (state.page - 1) * state.pageSize + 1;
  const last = Math.min(total, state.page * state.pageSize);

  const toggleSort = (id: string) => {
    if (state.sort === id) onChange({ order: state.order === "asc" ? "desc" : "asc", page: 1 });
    else onChange({ sort: id, order: "asc", page: 1 });
  };

  return (
    <div>
      <div className="table-tools">
        <input
          className="search-box"
          type="search"
          aria-label={`Search ${props.label.toLowerCase()}`}
          placeholder={props.searchPlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {props.toolbar}
      </div>
      {props.error ? (
        <ErrorState error={props.error} retry={props.retry} />
      ) : props.loading && !rows ? (
        <Loading />
      ) : rows && rows.length === 0 ? (
        props.empty
      ) : (
        <div className="table-wrap">
          <table className="data" aria-label={props.label}>
            <thead>
              {table.getHeaderGroups().map((group) => (
                <tr key={group.id}>
                  {group.headers.map((header) => {
                    const sortable = header.column.getCanSort();
                    const active = state.sort === header.column.id;
                    const align = (header.column.columnDef.meta as { align?: string } | undefined)?.align;
                    const text = flexRender(header.column.columnDef.header, header.getContext());
                    return (
                      <th
                        key={header.id}
                        className={align === "right" ? "right" : undefined}
                        aria-sort={active ? (state.order === "asc" ? "ascending" : "descending") : undefined}
                      >
                        {sortable ? (
                          <button type="button" onClick={() => toggleSort(header.column.id)}>
                            {text}
                            <span aria-hidden="true">{active ? (state.order === "asc" ? "▲" : "▼") : ""}</span>
                          </button>
                        ) : (
                          text
                        )}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className={props.onRowClick ? "clickable" : undefined}
                  onClick={() => props.onRowClick?.(row.original)}
                >
                  {row.getVisibleCells().map((cell) => {
                    const align = (cell.column.columnDef.meta as { align?: string } | undefined)?.align;
                    return (
                      <td key={cell.id} className={align === "right" ? "right" : undefined}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="pager">
        <span>
          {first}–{last} of {total}
        </span>
        <div className="controls">
          <label>
            Rows per page{" "}
            <select
              className="select"
              style={{ width: "auto", padding: "4px 8px" }}
              value={state.pageSize}
              onChange={(e) => onChange({ pageSize: Number(e.target.value), page: 1 })}
            >
              {PAGE_SIZES.map((size) => (
                <option key={size}>{size}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="btn secondary small"
            disabled={state.page <= 1}
            onClick={() => onChange({ page: state.page - 1 })}
          >
            Previous
          </button>
          <span className="num">
            {state.page} / {pages}
          </span>
          <button
            type="button"
            className="btn secondary small"
            disabled={state.page >= pages}
            onClick={() => onChange({ page: state.page + 1 })}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
