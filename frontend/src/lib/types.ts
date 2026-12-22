// The shapes the backend's JSON API returns (spec Part 2 §4).

export type Stage = "new" | "qualified" | "proposal" | "negotiation" | "won" | "lost";
export type Status = "lead" | "qualified" | "customer";
export type ActivityType = "note" | "call" | "email" | "stage_change";

export interface OrgRef {
  id: number;
  name: string;
  deleted: boolean;
}

export interface ListPage<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface OrganizationRow {
  id: number;
  name: string;
  industry: string;
  website: string;
  contact_count: number;
  open_deal_count: number;
  open_value_cents: number;
}

export interface Organization {
  id: number;
  name: string;
  website: string;
  industry: string;
  notes: string;
  deleted: boolean;
  contacts: { id: number; name: string; job_title: string; email: string; status: Status }[];
  deals: Deal[];
}

export interface Contact {
  id: number;
  first_name: string;
  last_name: string;
  name: string;
  email: string;
  phone: string;
  job_title: string;
  status: Status;
  organization: OrgRef;
}

export interface ContactDetail extends Contact {
  deals: Deal[];
  timeline: Activity[];
}

export interface Deal {
  id: number;
  name: string;
  stage: Stage;
  value_cents: number;
  probability: number;
  probability_overridden: boolean;
  close_date: string;
  position: number;
  is_late: boolean;
  organization: OrgRef;
  contact: { id: number; name: string };
}

export interface DealDetail extends Deal {
  timeline: Activity[];
}

export interface Activity {
  id: number;
  type: ActivityType;
  contact_id: number | null;
  deal_id: number | null;
  contact_name: string | null;
  deal_name: string | null;
  description: string;
  occurred_at: string;
  follow_up_date: string | null;
  follow_up_done: boolean;
  from_stage: Stage | null;
  to_stage: Stage | null;
  editable: boolean;
  organization_name?: string | null;
  overdue?: boolean;
  days?: number;
}

export interface PipelineColumn {
  stage: Stage;
  count: number;
  value_cents: number;
  expected_cents: number;
  deals: Deal[];
}

export interface Pipeline {
  columns: PipelineColumn[];
  open_value_cents: number;
  expected_cents: number;
  late_count: number;
}

export interface Dashboard {
  months: number;
  today: string;
  open_value_cents: number;
  expected_cents: number;
  open_deal_count: number;
  late_count: number;
  revenue_won_cents: number;
  deals_won: number;
  monthly: { month: string; revenue_won_cents: number; deals_won: number; deals_lost: number }[];
  open_by_stage: { stage: Stage; count: number; value_cents: number; expected_cents: number }[];
  funnel: { stage: Stage; value_cents: number; count: number }[];
  recent_activity: Activity[];
  follow_ups: Activity[];
}

export interface DeletePreview {
  kind: "organization" | "contact" | "deal" | "activity";
  name: string;
  contacts?: number;
  deals?: number;
  open_deals?: number;
  open_value_cents?: number;
  activities?: number;
  blocking_deals?: { id: number; name: string }[];
}
