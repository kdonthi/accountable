import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, query } from "./api";
import type { Contact, ListPage, OrganizationRow } from "./types";

/** After any change, refetch everything on screen: the data set is small, and figures depend on each other. */
export function useRefreshAll() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "delete-preview" });
}

/** After a delete, refresh everything except the deleted record, which would only answer "not found". */
export function useRefreshAfterDelete() {
  const client = useQueryClient();
  return (kind: string, id: number) => {
    client.removeQueries({ queryKey: ["delete-preview"] });
    return client.invalidateQueries({
      predicate: (q) => !(q.queryKey[0] === kind && q.queryKey[1] === id) && q.queryKey[0] !== "delete-preview",
    });
  };
}

/** Live organizations for pickers (ghosts are left out, ORG-4). */
export function useOrganizationChoices() {
  return useQuery({
    queryKey: ["organizations", "choices"],
    queryFn: () => api.get<ListPage<OrganizationRow>>(`/organizations${query({ sort: "name", page_size: 1000 })}`),
    select: (page) => page.items,
  });
}

export function useContactChoices() {
  return useQuery({
    queryKey: ["contacts", "choices"],
    queryFn: () => api.get<ListPage<Contact>>(`/contacts${query({ sort: "name", page_size: 1000 })}`),
    select: (page) => page.items,
  });
}

export function useIndustries() {
  return useQuery({ queryKey: ["industries"], queryFn: () => api.get<string[]>("/industries") });
}

/** Today's date as the backend sees it, so "late" and "overdue" agree everywhere. */
export function useToday(): string | undefined {
  const { data } = useQuery({
    queryKey: ["today"],
    queryFn: () => api.get<{ today: string }>("/health"),
    staleTime: 60_000,
  });
  return data?.today;
}
