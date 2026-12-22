// The dashboard's charts. Recharts is used only in this file, styled once to match the brand.

import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { money, monthLabel, shortMoney } from "../../lib/format";
import { STAGE_COLOR, STAGE_INK, STAGE_LABEL } from "../../lib/stages";
import type { Dashboard } from "../../lib/types";

const AXIS = { fontSize: 11, fontFamily: "JetBrains Mono, monospace", fill: "#4F6D78" };
const GRID = "#DCE5E8";
const TOOLTIP = {
  contentStyle: { borderRadius: 10, border: "none", boxShadow: "0 6px 24px rgba(7,59,76,.16)", fontSize: 13 },
  labelStyle: { fontWeight: 600, color: "#073B4C" },
};

type Monthly = Dashboard["monthly"];

/** Revenue won per month: the line chart (DASH-3). */
export function RevenueChart({ monthly }: { monthly: Monthly }) {
  const data = monthly.map((m) => ({ month: monthLabel(m.month), revenue: m.revenue_won_cents }));
  return (
    <div className="chart fill" role="img" aria-label="Revenue won per month">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 4 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="month" tick={AXIS} axisLine={false} tickLine={false} />
          <YAxis tick={AXIS} axisLine={false} tickLine={false} tickFormatter={(v) => shortMoney(v)} width={56} />
          <Tooltip {...TOOLTIP} formatter={(v) => [money(Number(v)), "Revenue won"]} />
          <Area
            type="linear"
            dataKey="revenue"
            stroke="#073B4C"
            strokeWidth={2}
            fill="#E9F0F2"
            dot={{ r: 4, fill: "#073B4C", stroke: "#fff", strokeWidth: 2 }}
            activeDot={{ r: 6 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Deals won per month: the bar chart (DASH-3). */
export function DealsWonChart({ monthly }: { monthly: Monthly }) {
  const data = monthly.map((m) => ({ month: monthLabel(m.month), won: m.deals_won }));
  return (
    <div className="chart fill" role="img" aria-label="Deals won per month">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="month" tick={AXIS} axisLine={false} tickLine={false} interval={0} />
          <YAxis tick={AXIS} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip {...TOOLTIP} cursor={{ fill: "#F0F4F5" }} formatter={(v) => [v, "Deals won"]} />
          <Bar dataKey="won" fill="#05A57C" radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Open value per stage, one brand colour per stage (DASH-4). */
export function OpenByStage({ stages }: { stages: Dashboard["open_by_stage"] }) {
  const max = Math.max(1, ...stages.map((s) => s.value_cents));
  return (
    <ul className="stage-bars" aria-label="Open pipeline by stage">
      {stages.map((s) => (
        <li key={s.stage}>
          <span className="sb-name">{STAGE_LABEL[s.stage]}</span>
          <span className="sb-track">
            <span
              className="sb-fill"
              style={{ width: `${Math.max(2, (100 * s.value_cents) / max)}%`, background: STAGE_COLOR[s.stage] }}
            />
          </span>
          <span className="sb-value num">{shortMoney(s.value_cents)}</span>
          <span className="sb-exp num muted">{shortMoney(s.expected_cents)} exp.</span>
        </li>
      ))}
    </ul>
  );
}

/** The top-down funnel: value that reached each stage, with each stage's share of the one before (DASH-5). */
export function Funnel({ funnel }: { funnel: Dashboard["funnel"] }) {
  const max = Math.max(1, funnel[0]?.value_cents ?? 1);
  return (
    <ol className="funnel" aria-label="Sales funnel">
      {funnel.map((step, i) => {
        const previous = i > 0 ? funnel[i - 1] : null;
        const share = previous && previous.value_cents ? Math.round((100 * step.value_cents) / previous.value_cents) : null;
        return (
          <li key={step.stage}>
            <span className="funnel-track">
              <span
                className="funnel-bar"
                style={{
                  width: `${Math.max(12, (100 * step.value_cents) / max)}%`,
                  background: STAGE_COLOR[step.stage],
                  color: STAGE_INK[step.stage],
                }}
              >
                {STAGE_LABEL[step.stage]}
              </span>
            </span>
            <span className="funnel-value num">{shortMoney(step.value_cents)}</span>
            <span className="funnel-share num muted">
              {share === null ? `${step.count} deals` : `${share}% of ${STAGE_LABEL[previous!.stage]}`}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
