import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "../components/Button";
import { Panel } from "../components/Panel";
import { EmptyState, ErrorState, Loading } from "../components/States";
import { ACTIVITY_ICON } from "../components/Timeline";
import { useToast } from "../components/Toasts";
import { api } from "../lib/api";
import { followUpLabel, plural, relativeTime, shortMoney } from "../lib/format";
import { useRefreshAll } from "../lib/queries";
import type { Activity, Dashboard as DashboardData } from "../lib/types";
import { DealsWonChart, Funnel, OpenByStage, RevenueChart } from "./dashboard/Charts";

const PERIODS = [3, 6, 12];

/** How sales are going at a glance (DASH-1 to DASH-9), laid out as in mockup 4. */
export function Dashboard() {
  const [params, setParams] = useSearchParams();
  const months = PERIODS.includes(Number(params.get("months"))) ? Number(params.get("months")) : 12;
  const data = useQuery({
    queryKey: ["dashboard", months],
    queryFn: () => api.get<DashboardData>(`/dashboard?months=${months}`),
    placeholderData: (previous) => previous,
  });

  if (data.isLoading) return <Loading label="Loading the dashboard" />;
  if (data.error || !data.data) return <ErrorState error={data.error} retry={() => data.refetch()} />;
  const d = data.data;
  const overdue = d.follow_ups.filter((f) => f.overdue).length;

  return (
    <>
      <div className="lede">
        <div>
          <div className="eyebrow">Dashboard · All amounts in US dollars</div>
          <p className="statement">
            You have <span className="good">{shortMoney(d.open_value_cents)}</span> in open deals, worth{" "}
            <span className="good">{shortMoney(d.expected_cents)}</span> expected.{" "}
            {d.late_count ? (
              <>
                <span className="warn">{plural(d.late_count, "deal")}</span> {d.late_count === 1 ? "is" : "are"} running late.
              </>
            ) : (
              "Nothing is running late."
            )}
          </p>
        </div>
        <div className="seg" role="group" aria-label="Period">
          {PERIODS.map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={months === p}
              aria-label={`${p} months`}
              onClick={() => setParams(p === 12 ? {} : { months: String(p) }, { replace: true })}
            >
              {p}m
            </button>
          ))}
        </div>
      </div>

      <section className="strip panel" aria-label="Headline figures">
        <Figure label="Open pipeline" value={shortMoney(d.open_value_cents)} testId="fig-open" />
        <Figure label="Expected revenue" value={shortMoney(d.expected_cents)} testId="fig-expected" />
        <Figure label={`Revenue won, ${months} months`} value={shortMoney(d.revenue_won_cents)} testId="fig-revenue" />
        <Figure label={`Deals won, ${months} months`} value={String(d.deals_won)} testId="fig-won" />
        <Figure label="Late deals" value={String(d.late_count)} alert={d.late_count > 0} testId="fig-late" />
      </section>

      <div className="grid-wide">
        <Panel title="Revenue won per month" aside={<span className="chip num">{shortMoney(d.revenue_won_cents)} total</span>}>
          <RevenueChart monthly={d.monthly} />
        </Panel>
        <Panel title="Follow-ups" aside={overdue > 0 && <span className="chip alert">{overdue} overdue</span>}>
          <FollowUps items={d.follow_ups} />
        </Panel>
      </div>

      <div className="grid-three">
        <Panel title="Deals won per month">
          <DealsWonChart monthly={d.monthly} />
        </Panel>
        <Panel title="Open pipeline by stage" aside={<span className="chip num">{shortMoney(d.expected_cents)} expected</span>}>
          <OpenByStage stages={d.open_by_stage} />
          <p className="muted small" style={{ marginTop: 12 }}>
            Expected is each deal's value × its chance of closing.
          </p>
        </Panel>
        <Panel title="Recent activity">
          <RecentActivity items={d.recent_activity} />
        </Panel>
      </div>

      <Panel title="Sales funnel" aside={<span className="muted small">Value that reached each stage, all deals</span>}>
        <Funnel funnel={d.funnel} />
      </Panel>
    </>
  );
}

function Figure({ label, value, alert, testId }: { label: string; value: string; alert?: boolean; testId: string }) {
  return (
    <div className="figure">
      <div className="figure-label">{label}</div>
      <div className={`figure-value num${alert ? " late-text" : ""}`} data-testid={testId}>
        {value}
      </div>
    </div>
  );
}

function linkFor(item: Activity) {
  return item.deal_id ? `/deals/${item.deal_id}` : `/contacts/${item.contact_id}`;
}

function FollowUps({ items }: { items: Activity[] }) {
  const toast = useToast();
  const refresh = useRefreshAll();
  const done = useMutation({
    mutationFn: (id: number) => api.patch(`/activities/${id}`, { follow_up_done: true }),
    onSuccess: () => {
      toast("Follow-up marked done.");
      refresh();
    },
    onError: (error) => toast((error as Error).message, true),
  });
  if (!items.length) return <EmptyState title="No follow-ups due.">Add a follow-up date when you log an activity.</EmptyState>;
  return (
    <ul className="followups" aria-label="Follow-ups">
      {items.slice(0, 4).map((f) => (
        <li key={f.id} className={f.overdue ? "over" : undefined}>
          <div>
            <Link className="fu-title" to={linkFor(f)}>
              {f.description}
            </Link>
            <div className="fu-sub">
              {[f.organization_name, f.deal_name ?? f.contact_name].filter(Boolean).join(" · ")}
            </div>
          </div>
          <div className="fu-right">
            <span className={f.overdue ? "late-text" : "muted"}>
              {f.overdue ? "⚠ " : ""}
              {followUpLabel(f.follow_up_date!, offsetToday(f))}
            </span>
            <Button variant="ghost" onClick={() => done.mutate(f.id)} disabled={done.isPending} aria-label={`Mark done: ${f.description}`}>
              Mark done
            </Button>
          </div>
        </li>
      ))}
      {items.length > 4 && <li className="muted small">and {items.length - 4} more</li>}
    </ul>
  );
}

/** The backend says how many days away a follow-up is; work back to its "today" so labels agree with it. */
function offsetToday(f: Activity): string {
  const due = new Date(`${f.follow_up_date}T12:00:00`);
  due.setDate(due.getDate() - (f.days ?? 0));
  return `${due.getFullYear()}-${String(due.getMonth() + 1).padStart(2, "0")}-${String(due.getDate()).padStart(2, "0")}`;
}

function RecentActivity({ items }: { items: Activity[] }) {
  if (!items.length) return <EmptyState title="Nothing has happened yet." />;
  return (
    <ul className="recent" aria-label="Recent activity">
      {items.slice(0, 5).map((a) => (
        <li key={a.id}>
          <span className={`tl-icon ${a.type}`} aria-hidden="true">
            {ACTIVITY_ICON[a.type]}
          </span>
          <div>
            <Link className="fu-title" to={linkFor(a)}>
              {a.type === "stage_change" && a.deal_name
                ? `${a.deal_name} ${a.description[0].toLowerCase()}${a.description.slice(1)}`
                : a.description}
            </Link>
            <div className="fu-sub">
              {[a.organization_name, relativeTime(a.occurred_at)].filter(Boolean).join(" · ")}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
